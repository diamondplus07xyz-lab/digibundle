// Vercel Serverless Function: /api/paypal
// Enterprise PayPal v2 Orders API Integration
// Seamless Multi-Currency (INR -> USD) Real-Time Conversion & Instant Fulfillment

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
const PAYPAL_SECRET = process.env.PAYPAL_SECRET || '';
const PAYPAL_MODE = process.env.PAYPAL_MODE || 'live';

// Persistent in-memory cache across serverless invocations for instantaneous order reconstruction
const pendingPaypalOrders = global.__pendingPaypalOrders || (global.__pendingPaypalOrders = new Map());

// Helper: Obtain OAuth2 Bearer Access Token from PayPal
async function getPaypalToken(clientId, clientSecret, mode) {
  const baseUrl = mode === 'sandbox' ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`PayPal OAuth authentication failed: ${res.status} ${errText}`);
  }

  const data = await res.json();
  return { token: data.access_token, baseUrl };
}

export default async function handler(req, res) {
  // CORS Security Headers
  const origin = req.headers.origin || '';
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const clientId = PAYPAL_CLIENT_ID;
  const clientSecret = PAYPAL_SECRET;
  const mode = PAYPAL_MODE;

  if (!clientId || !clientSecret) {
    return res.status(503).json({ success: false, error: 'PayPal gateway is not configured on the server' });
  }

  // =========================================================================
  // GET: Check / Capture PayPal order status by token or order_id
  // =========================================================================
  if (req.method === 'GET') {
    const orderId = req.query.order_id || req.query.token;
    if (!orderId) {
      return res.status(400).json({ success: false, error: 'Missing order_id or token parameter' });
    }

    const cleanOrderId = String(orderId).trim();

    try {
      const { token, baseUrl } = await getPaypalToken(clientId, clientSecret, mode);

      // Check current order details
      const detailRes = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(cleanOrderId)}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const orderData = await detailRes.json().catch(() => null);
      if (!orderData) {
        return res.status(502).json({ success: false, error: 'Invalid response from PayPal' });
      }
      const cached = pendingPaypalOrders.get(cleanOrderId);

      if (!detailRes.ok) {
        return res.status(detailRes.status).json({
          success: false,
          error: orderData.message || 'Failed to inspect PayPal order'
        });
      }

      // If order is APPROVED by customer but not yet CAPTURED, capture it now!
      if (orderData.status === 'APPROVED') {
        const captureRes = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(cleanOrderId)}/capture`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        const captureData = await captureRes.json().catch(() => null);

        if (!captureRes.ok || !captureData) {
          return res.status(502).json({
            success: false,
            error: captureData?.message || captureData?.details?.[0]?.description || 'PayPal capture failed'
          });
        }

        if (captureData.status === 'COMPLETED' || captureData.status === 'SAVED') {
          return res.status(200).json({
            success: true,
            paid: true,
            status: 'COMPLETED',
            paypalOrderId: cleanOrderId,
            order_id: cached?.orderId || cleanOrderId,
            amount: cached?.usdAmount || captureData.purchase_units?.[0]?.payments?.captures?.[0]?.amount?.value,
            currency: 'USD',
            items: cached?.items || null,
            customer_name: cached?.customerName || '',
            customer_phone: cached?.customerPhone || '',
            customer_email: cached?.customerEmail || '',
            customer_state: cached?.customerState || '',
            customer_city: cached?.customerCity || ''
          });
        }
      }

      const isCompleted = orderData.status === 'COMPLETED';

      return res.status(200).json({
        success: true,
        paid: isCompleted,
        status: orderData.status,
        paypalOrderId: cleanOrderId,
        order_id: cached?.orderId || cleanOrderId,
        amount: cached?.usdAmount || orderData.purchase_units?.[0]?.amount?.value,
        currency: 'USD',
        items: cached?.items || null,
        customer_name: cached?.customerName || '',
        customer_phone: cached?.customerPhone || '',
        customer_email: cached?.customerEmail || '',
        customer_state: cached?.customerState || '',
        customer_city: cached?.customerCity || ''
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  // =========================================================================
  // POST: Create Order OR Capture Order
  // =========================================================================
  if (req.method === 'POST') {
    try {
      let body;
      try {
        body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      } catch (parseErr) {
        return res.status(400).json({ success: false, error: 'Invalid JSON request body' });
      }
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ success: false, error: 'Invalid request body' });
      }
      const { action, paypalOrderId, orderId, usdAmount, inrTotal, customerName, customerEmail, customerPhone, customerState, customerCity, returnUrl, cancelUrl, items } = body;

      const { token, baseUrl } = await getPaypalToken(clientId, clientSecret, mode);

      // ACTION 1: CAPTURE ORDER
      if (action === 'capture_order' && paypalOrderId) {
        const cleanId = String(paypalOrderId).trim();
        const captureRes = await fetch(`${baseUrl}/v2/checkout/orders/${encodeURIComponent(cleanId)}/capture`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        const captureData = await captureRes.json().catch(() => null);
        if (!captureData) {
          return res.status(502).json({ success: false, error: 'Invalid response from PayPal capture' });
        }
        const cached = pendingPaypalOrders.get(cleanId);

        if (captureRes.ok && (captureData.status === 'COMPLETED' || captureData.status === 'SAVED')) {
          return res.status(200).json({
            success: true,
            paid: true,
            status: 'COMPLETED',
            paypalOrderId: cleanId,
            orderId: cached?.orderId || cleanId,
            items: cached?.items || null,
            customerName: cached?.customerName || '',
            customerPhone: cached?.customerPhone || '',
            customerEmail: cached?.customerEmail || '',
            customerState: cached?.customerState || '',
            customerCity: cached?.customerCity || ''
          });
        } else {
          return res.status(captureRes.status).json({
            success: false,
            error: captureData.message || captureData.details?.[0]?.description || 'PayPal capture failed'
          });
        }
      }

      // ACTION 2: CREATE ORDER
      if (!usdAmount || Number(usdAmount) <= 0) {
        return res.status(400).json({ success: false, error: 'Valid usdAmount is required' });
      }

      const formattedUsd = Number(usdAmount).toFixed(2);
      let hostUrl = 'https://www.cheapreels.in';
      if (req.headers.referer) {
        try {
          hostUrl = new URL(req.headers.referer).origin;
        } catch (e) {}
      }
      const cleanOrderId = orderId || ('CR-' + Math.floor(100000 + Math.random() * 900000));
      const finalReturnUrl = returnUrl || `${hostUrl}/?paypal_return=true&order_id=${cleanOrderId}`;
      const finalCancelUrl = cancelUrl || `${hostUrl}/?paypal_cancel=true`;

      const orderPayload = {
        intent: 'CAPTURE',
        purchase_units: [
          {
            reference_id: cleanOrderId,
            description: `Cheap Reels (${items?.length || 1} Bundles)`,
            amount: {
              currency_code: 'USD',
              value: formattedUsd
            }
          }
        ],
        application_context: {
          brand_name: 'Cheap Reels',
          landing_page: 'NO_PREFERENCE',
          user_action: 'PAY_NOW',
          return_url: finalReturnUrl,
          cancel_url: finalCancelUrl
        }
      };

      const orderRes = await fetch(`${baseUrl}/v2/checkout/orders`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });

      const orderData = await orderRes.json().catch(() => null);
      if (!orderData) {
        return res.status(502).json({ success: false, error: 'Invalid response from PayPal' });
      }

      if (!orderRes.ok || !orderData.id) {
        return res.status(orderRes.status).json({
          success: false,
          error: orderData.message || orderData.details?.[0]?.description || 'Failed to create PayPal order'
        });
      }

      const approveUrl = orderData.links?.find(l => l.rel === 'approve')?.href || '';

      // Cache pending order details for seamless return fulfillment
      const pendingData = {
        orderId: cleanOrderId,
        paypalOrderId: orderData.id,
        usdAmount: formattedUsd,
        inrTotal: inrTotal || 0,
        customerName: customerName || 'Customer',
        customerEmail: customerEmail || 'reelscheap@gmail.com',
        customerPhone: customerPhone || '',
        customerState: customerState || '',
        customerCity: customerCity || '',
        items: items || [],
        createdAt: Date.now()
      };

      pendingPaypalOrders.set(orderData.id, pendingData);
      pendingPaypalOrders.set(cleanOrderId, pendingData);

      // Prune pendingPaypalOrders when size > 500
      if (pendingPaypalOrders.size > 500) {
        const now = Date.now();
        for (const [k, v] of pendingPaypalOrders.entries()) {
          if (now - (v?.createdAt || 0) > 86400000) {
            pendingPaypalOrders.delete(k);
          }
        }
        if (pendingPaypalOrders.size > 500) {
          const excess = pendingPaypalOrders.size - 500;
          let removed = 0;
          for (const k of pendingPaypalOrders.keys()) {
            pendingPaypalOrders.delete(k);
            removed += 1;
            if (removed >= excess) break;
          }
        }
      }

      return res.status(200).json({
        success: true,
        paypalOrderId: orderData.id,
        orderId: cleanOrderId,
        usdAmount: formattedUsd,
        approveUrl
      });
    } catch (err) {
      return res.status(500).json({ success: false, error: err.message });
    }
  }

  return res.status(405).json({ success: false, error: 'Method Not Allowed' });
}
