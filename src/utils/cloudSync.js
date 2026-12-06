/**
 * Cross-Device Cloud Sync Utility for Cheap Reels Store
 * Keeps Admin Panel changes, Orders, Visitor Analytics, and Reels Bundles
 * in 100% sync across PC, Mobile, and all visitors safely via backend API.
 * 
 * Central Single Source of Truth architecture:
 * - Reads & writes directly to /api/sync (backed by persistent Central Database)
 * - Anti-caching query parameters and headers (zero stale data)
 * - Verified admin session bearer tokens for administrative mutations
 */

export function getAdminAuthToken() {
  if (typeof window === 'undefined') return '';
  try {
    return (typeof sessionStorage !== 'undefined' && (
      sessionStorage.getItem('cheap_reels_admin_token') ||
      sessionStorage.getItem('cheap_reels_admin_auth_token')
    )) || (typeof localStorage !== 'undefined' && (
      localStorage.getItem('cheap_reels_admin_token') ||
      localStorage.getItem('cheap_reels_admin_auth_token')
    )) || '';
  } catch (e) {
    return '';
  }
}

/**
 * Fetch latest store data (config, bundles, orders, visitorStats, activityLogs) from Central Database
 */
export async function fetchCloudStoreData() {
  const cacheBuster = Date.now();
  const adminToken = getAdminAuthToken();

  // 1. Primary: Central Database API endpoint (/api/sync)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7000);

    const headers = {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Pragma': 'no-cache',
      'Accept': 'application/json'
    };
    if (adminToken) {
      headers['Authorization'] = `Bearer ${adminToken}`;
    }

    const res = await fetch(`/api/sync?t=${cacheBuster}`, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
      headers
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const json = await res.json().catch(() => null);
      if (json && json.success && json.data && Array.isArray(json.data.bundles) && json.data.bundles.length > 0) {
        return json.data;
      }
    }
  } catch (err) {
    console.warn('Central DB sync API temporarily unreachable, trying static backup:', err);
  }

  // 2. Secondary fallback: Static /data/store_config.json
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(`/data/store_config.json?v=${cacheBuster}`, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && Array.isArray(data.bundles) && data.bundles.length > 0) {
        return data;
      }
    }
  } catch (err) {
    console.warn('Static backup config fetch failed:', err);
  }

  return null;
}

/**
 * Push updated configuration, bundles, orders, and visitor stats to Central Database
 */
export async function pushCloudStoreData({ config, bundles, orders, visitorStats, activityLogs, adminSessions, action, isAdmin, updateType, lastModifiedByDevice, lastModifiedDeviceLabel }) {
  const adminToken = getAdminAuthToken();
  const hasAdminToken = Boolean(adminToken);
  const isAdminPush = Boolean(hasAdminToken && (isAdmin || action === 'admin_action' || config || bundles || adminSessions));

  const payload = {
    version: '2.0',
    updatedAt: Date.now(),
    ...(hasAdminToken && config ? { config } : {}),
    ...(hasAdminToken && bundles ? { bundles } : {}),
    ...(orders ? { orders } : {}),
    ...(visitorStats ? { visitorStats } : {}),
    ...(activityLogs ? { activityLogs } : {}),
    ...(hasAdminToken && adminSessions ? { adminSessions } : {}),
    action: (action === 'admin_action' && !hasAdminToken) ? 'sync_update' : (action || (isAdminPush ? 'admin_action' : 'sync_update')),
    ...(updateType ? { updateType } : {}),
    ...(lastModifiedByDevice ? { lastModifiedByDevice } : {}),
    ...(lastModifiedDeviceLabel ? { lastModifiedDeviceLabel } : {})
  };

  try {
    const headers = {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
      'Accept': 'application/json'
    };

    if (adminToken) {
      headers['Authorization'] = `Bearer ${adminToken}`;
    }

    const res = await fetch(`/api/sync?t=${Date.now()}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    const rawText = await res.text().catch(() => '');
    let resJson = null;
    if (rawText) {
      try {
        resJson = JSON.parse(rawText);
      } catch (parseErr) {
        resJson = null;
      }
    }

    if (res.ok && resJson && (resJson.success === true || (resJson.success !== false && (resJson.data !== undefined || resJson.updatedAt !== undefined)))) {
      return {
        success: true,
        updatedAt: resJson.updatedAt || payload.updatedAt,
        data: resJson.data
      };
    }

    if (res.ok && !resJson) {
      const errorMsg = 'Non-JSON 200 response from /api/sync (API route unavailable or misrouted)';
      console.warn('Central database push warning:', errorMsg);
      return {
        success: false,
        error: errorMsg,
        updatedAt: payload.updatedAt
      };
    }

    const errorMsg = resJson?.error || `Server responded with status ${res.status}`;
    console.error('Central database push failed:', errorMsg);
    return {
      success: false,
      status: res.status,
      code: resJson?.code,
      error: errorMsg,
      updatedAt: payload.updatedAt
    };
  } catch (err) {
    console.error('POST /api/sync network error:', err);
    return {
      success: false,
      error: err?.message || 'Network connection failed while saving to database',
      updatedAt: payload.updatedAt
    };
  }
}
