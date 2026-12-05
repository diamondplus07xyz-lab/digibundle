// Vercel Serverless Function: /api/cashfree
// Enterprise Cashfree Payment Gateway Order Creation & Verification Endpoint
// Supports Cashfree PG v2023-08-01 API with Automatic Google Drive Delivery

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID || '';
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY || '';
const CASHFREE_ENV = process.env.CASHFREE_ENV || 'production';

// Persistent in-memory cache across serverless invocations for instantaneous order reconstruction
const pendingCashfreeOrders = global.__pendingCashfreeOrders || (global.__pendingCashfreeOrders = new Map());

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

  if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
    return res.status(503).json({ success: false, error: 'Cashfree gateway is not configured on the server' });
  }

  const baseUrl = CASHFREE_ENV === 'sandbox' 
    ? 'https://sandbox.cashfree.com/pg' 
    : 'https://api.cashfree.com/pg';

  // =========================================================================
  // GET: Verify payment status of an existing Cashfree order & return items/links
  // =========================================================================
  if (req.method === 'GET') {
    const { order_id, phone, email } = req.query;
    if (!order_id) {
      return res.status(400).json({ success: false, error: 'Missing order_id query parameter' });
    }

    const cleanOrderId = String(order_id).trim();

    try {
      const cfRes = await fetch(`${baseUrl}/orders/${encodeURIComponent(cleanOrderId)}`, {
        method: 'GET',
        headers: {
          'x-client-id': CASHFREE_APP_ID,
          'x-client-secret': CASHFREE_SECRET_KEY,
          'x-api-version': '2023-08-01',
          'Accept': 'application/json'
        }
      });

      const cfData = await cfRes.json().catch(() => null);
      if (!cfData) {
        return res.status(502).json({ success: false, error: 'Invalid response from Cashfree' });
      }
      const cached = pendingCashfreeOrders.get(cleanOrderId);

      if (cfRes.ok) {
        const orderPhone = String(cached?.customerPhone || cfData.customer_details?.customer_phone || '').replace(/\D/g, '').slice(-10);
        const orderEmail = String(cached?.customerEmail || cfData.customer_details?.customer_email || '').trim().toLowerCase();
        const reqPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
        const reqEmail = email ? String(email).trim().toLowerCase() : '';
        const hasIdentityMatch = Boolean(
          (reqPhone && orderPhone && reqPhone === orderPhone) ||
          (reqEmail && orderEmail && reqEmail === orderEmail)
        );

        return res.status(200).json({
          success: true,
          order_id: cfData.order_id,
          order_status: cfData.order_status,
          order_amount: cfData.order_amount,
          paid: cfData.order_status === 'PAID',
          items: hasIdentityMatch ? (cached?.items || null) : null,
          ...(hasIdentityMatch ? {
            customer_name: cached?.customerName || cfData.customer_details?.customer_name || '',
            customer_phone: orderPhone,
            customer_email: orderEmail,
            customer_state: cached?.customerState || '',
            customer_city: cached?.customerCity || ''
          } : {})
        });
      } else {
        return res.status(cfRes.status).json({
          success: false,
          error: cfData.message || 'Cashfree verification failed'
        });
      }
    } catch (err) {
      return res.status(502).json({ success: false, error: err.message });
    }
  }

  // =========================================================================
  // POST: Create a new order and generate payment_session_id for checkout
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
      const { orderId, amount, customerName, customerEmail, customerPhone, customerState, customerCity, returnUrl, items } = body;

      const numericAmount = Number(amount);
      if (!orderId || !Number.isFinite(numericAmount) || numericAmount < 49) {
        return res.status(400).json({ success: false, error: 'Valid orderId and amount (>= 49) are required' });
      }

      const cleanPhone = (customerPhone || '').replace(/\D/g, '').slice(-10) || '9999999999';
      const cleanName = (customerName || 'Customer').trim();
      const cleanEmail = (customerEmail || 'reelscheap@gmail.com').trim();
      const cleanState = (customerState || '').trim();
      const cleanCity = (customerCity || '').trim();
      const cleanOrderId = String(orderId).trim();

      // Cache pending order so redirect return can recover items and Drive links immediately
      pendingCashfreeOrders.set(cleanOrderId, {
        orderId: cleanOrderId,
        amount: Number(amount),
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        customerState: cleanState,
        customerCity: cleanCity,
        items: Array.isArray(items) ? items : [],
        createdAt: Date.now()
      });

      // Prune old cached orders older than 24h
      const now = Date.now();
      for (const [key, val] of pendingCashfreeOrders.entries()) {
        if (now - (val.createdAt || 0) > 86400000) {
          pendingCashfreeOrders.delete(key);
        }
      }

      const defaultReturnUrl = `https://www.cheapreels.in/?cf_order_id=${encodeURIComponent(cleanOrderId)}`;
      const targetReturnUrl = returnUrl || defaultReturnUrl;

      const orderPayload = {
        order_id: cleanOrderId,
        order_amount: Number(amount),
        order_currency: 'INR',
        customer_details: {
          customer_id: `cust_${cleanPhone}`,
          customer_name: cleanName,
          customer_email: cleanEmail,
          customer_phone: cleanPhone
        },
        order_meta: {
          return_url: targetReturnUrl
        },
        order_tags: {
          order_id: cleanOrderId.slice(0, 40)
        },
        order_note: `Cheap Reels Store: ${cleanOrderId}`
      };

      const cfRes = await fetch(`${baseUrl}/orders`, {
        method: 'POST',
        headers: {
          'x-client-id': CASHFREE_APP_ID,
          'x-client-secret': CASHFREE_SECRET_KEY,
          'x-api-version': '2023-08-01',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderPayload)
      });

      const cfData = await cfRes.json().catch(() => null);
      if (!cfData) {
        return res.status(502).json({ success: false, error: 'Invalid response from Cashfree' });
      }

      if (cfRes.ok && cfData.payment_session_id) {
        return res.status(200).json({
          success: true,
          order_id: cfData.order_id,
          cf_order_id: cfData.cf_order_id,
          payment_session_id: cfData.payment_session_id,
          order_status: cfData.order_status
        });
      } else {
        console.error('Cashfree API error:', cfRes.status, cfData);
        return res.status(cfRes.status || 400).json({
          success: false,
          error: cfData.message || 'Failed to initialize Cashfree payment session'
        });
      }
    } catch (err) {
      console.error('Cashfree order creation exception:', err);
      return res.status(500).json({
        success: false,
        error: 'Internal server error initializing Cashfree payment: ' + err.message
      });
    }
  }

  return res.status(405).json({ success: false, error: 'Method not allowed' });
}
