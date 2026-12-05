// Vercel Serverless Function: /api/indexnow
// Instant URL Submission Protocol for Bing, Yandex, Seznam & Naver
// Automatically notifies search engines of created or modified URLs in real time.

export const INDEXNOW_KEY = 'c7f938e210a442d992e5917812903e48';
export const INDEXNOW_HOST = 'www.cheapreels.in';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  try {
    let body = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch (parseErr) {
        return res.status(400).json({ success: false, error: 'Invalid JSON payload' });
      }
    }
    if (body !== undefined && body !== null && typeof body !== 'object') {
      return res.status(400).json({ success: false, error: 'Invalid request body' });
    }

    let urlList = body?.urlList || [];

    if (body?.url && typeof body.url === 'string') {
      urlList = [body.url];
    }

    if (!Array.isArray(urlList) || urlList.length === 0) {
      urlList = [`https://${INDEXNOW_HOST}/`];
    }

    // Validate and format URLs — only allow strings belonging to cheapreels.in
    const formattedUrls = [];
    for (const u of urlList) {
      if (typeof u !== 'string' || !u.trim()) {
        return res.status(400).json({ success: false, error: 'All urlList items must be non-empty strings' });
      }
      const trimmed = u.trim();
      const candidate = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${INDEXNOW_HOST}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
      try {
        const parsed = new URL(candidate);
        const host = parsed.hostname.toLowerCase();
        if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') ||
            (host !== 'cheapreels.in' && host !== 'www.cheapreels.in')) {
          return res.status(400).json({ success: false, error: 'Invalid URL: only cheapreels.in URLs are permitted' });
        }
        formattedUrls.push(parsed.href);
      } catch (urlErr) {
        return res.status(400).json({ success: false, error: 'Malformed URL in urlList' });
      }
    }

    const payload = {
      host: INDEXNOW_HOST,
      key: INDEXNOW_KEY,
      keyLocation: `https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`,
      urlList: formattedUrls
    };

    // Submit to IndexNow API (Bing & Participating Search Engines)
    const indexNowResponse = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'CheapReels-IndexNow/1.0'
      },
      body: JSON.stringify(payload)
    });

    const isSuccess = indexNowResponse.status === 200 || indexNowResponse.status === 202;

    return res.status(200).json({
      success: isSuccess,
      status: indexNowResponse.status,
      message: isSuccess ? 'URLs submitted to IndexNow search engines!' : 'IndexNow received submission',
      submittedCount: formattedUrls.length,
      urls: formattedUrls
    });
  } catch (err) {
    console.error('IndexNow submission error:', err);
    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
}
