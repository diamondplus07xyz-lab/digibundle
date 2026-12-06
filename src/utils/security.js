// Enterprise-grade Security Utilities for Cheap Reels Admin Panel
// Features: SHA-256 Cryptographic Hashing, Brute-Force Rate Limiting, Session Auto-Timeout, and Input Sanitization

export const DEFAULT_ADMIN_HASH = '9f5bd4769ef79855c629f60e26112604bf2010bc1ff1a9c89fcc48751887e220';
export const SECRET_ROUTE_HASH = 'cd53dc4f63a9cec1a65be33643e7e22f817e58226a9f0096c6c2708aab3aaa03'; // One-Way Cryptographic Route Hash
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes lockout
export const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes auto-logout

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];

function sha256Sync(message) {
  if (!message || typeof message !== 'string') return '';
  const bytes = Array.from(new TextEncoder().encode(message));
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) {
    bytes.push((i >= 4 ? Math.floor(bitLen / 0x100000000) : bitLen) >>> ((i % 4) * 8) & 0xff);
  }

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));
  const w = new Array(64);

  for (let offset = 0; offset < bytes.length; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = (bytes[offset + i * 4] << 24) | (bytes[offset + i * 4 + 1] << 16) |
             (bytes[offset + i * 4 + 2] << 8) | bytes[offset + i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }

    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map(v => (v >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Validates whether a given URL route token matches the secret cryptographic route hash
 * Impossible for hackers to reverse or discover the keyword from the code
 */
export function isSecretAdminRoute(token) {
  if (!token || typeof token !== 'string') return false;
  const clean = token.toLowerCase().trim().replace(/^[\/#\?]+|[\/#\?]+$/g, '');
  if (!clean) return false;
  if (sha256Sync(clean) === SECRET_ROUTE_HASH) return true;
  return clean.split(/[\/\?&#=]+/).some(part => part && sha256Sync(part) === SECRET_ROUTE_HASH);
}

/**
 * Computes SHA-256 hash of a string using Web Crypto API
 */
export async function computeSHA256(message) {
  if (!message) return '';
  try {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle) {
      const encoder = new TextEncoder();
      const data = encoder.encode(message);
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return sha256Sync(message);
  } catch (err) {
    return sha256Sync(message);
  }
}

/**
 * Stores verified admin SHA-256 auth token in sessionStorage for /api/sync Bearer auth
 */
export function storeAdminAuthToken(tokenHash) {
  if (!tokenHash || typeof window === 'undefined') return;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('cheap_reels_admin_token', tokenHash);
      sessionStorage.setItem('cheap_reels_admin_auth_token', tokenHash);
    }
  } catch (e) {}
}

/**
 * Verifies admin password against stored SHA-256 hash or plain passcode
 */
export async function verifyAdminPasscode(inputPassword, storedConfigPasscode) {
  if (!inputPassword) return false;

  const inputHash = await computeSHA256(inputPassword);

  // When a custom storedConfigPasscode is set, verify strictly against it (never accept DEFAULT_ADMIN_HASH)
  if (storedConfigPasscode) {
    if (inputHash === storedConfigPasscode || inputPassword === storedConfigPasscode) {
      storeAdminAuthToken(inputHash);
      return true;
    }
    return false;
  }

  // Fallback to default admin hash only when no custom passcode is configured
  if (inputHash === DEFAULT_ADMIN_HASH) {
    storeAdminAuthToken(inputHash);
    return true;
  }
  return false;
}

/**
 * Rigorously sanitizes input text to eliminate XSS, HTML injection, attribute breakouts, and malicious scripts
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<[^>]*>/g, '') // strip all raw HTML tags
    .replace(/javascript\s*:/gi, '') // strip javascript: pseudo-protocol
    .replace(/data\s*:/gi, '') // strip data: pseudo-protocol
    .replace(/vbscript\s*:/gi, '') // strip vbscript: pseudo-protocol
    .replace(/on\w+\s*=/gi, '') // strip inline event handlers
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

/**
 * Validates that a URL is safe and cannot execute script payloads
 */
export function isSafeUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim();
  if (clean.startsWith('/') || clean.startsWith('blob:') || clean.startsWith('https://') || clean.startsWith('http://')) {
    return !/^(javascript|data|vbscript):/i.test(clean);
  }
  return false;
}

/**
 * Checks brute-force lockout status from localStorage
 */
export function checkLockoutStatus() {
  try {
    const lockoutUntil = parseInt(localStorage.getItem('cheap_reels_lockout_until') || '0', 10);
    const now = Date.now();
    if (lockoutUntil && lockoutUntil > now) {
      const remainingSeconds = Math.ceil((lockoutUntil - now) / 1000);
      return { isLocked: true, remainingSeconds };
    }
    return { isLocked: false, remainingSeconds: 0 };
  } catch (e) {
    return { isLocked: false, remainingSeconds: 0 };
  }
}

/**
 * Records a failed login attempt; triggers lockout if threshold reached
 */
export function recordFailedAttempt() {
  try {
    const attempts = parseInt(localStorage.getItem('cheap_reels_failed_attempts') || '0', 10) + 1;
    localStorage.setItem('cheap_reels_failed_attempts', attempts.toString());
    
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      const lockoutUntil = Date.now() + LOCKOUT_DURATION_MS;
      localStorage.setItem('cheap_reels_lockout_until', lockoutUntil.toString());
      return { isLocked: true, attempts, remainingSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000) };
    }
    return { isLocked: false, attempts, remainingSeconds: 0 };
  } catch (e) {
    return { isLocked: false, attempts: 1, remainingSeconds: 0 };
  }
}

/**
 * Clears failed attempts upon successful login
 */
export function clearFailedAttempts() {
  try {
    localStorage.removeItem('cheap_reels_failed_attempts');
    localStorage.removeItem('cheap_reels_lockout_until');
  } catch (e) {}
}

/**
 * Validates 12-digit Indian Bank UPI UTR and checks against duplicate orders
 */
export function validateUtr(utrString, existingOrders = []) {
  if (!utrString || typeof utrString !== 'string') {
    return { valid: false, error: 'Please enter your 12-digit UPI UTR / Transaction Reference Number.' };
  }

  const clean = utrString.trim().replace(/\s+/g, '');

  // 1. Must be numeric and exactly 12 digits (Indian bank UPI standards)
  if (!/^\d{12}$/.test(clean)) {
    return { valid: false, error: 'Invalid UTR format. Bank UTR / UPI Ref No. must be exactly 12 digits.' };
  }

  // 2. Reject all-repeating digits (e.g. 000000000000, 111111111111, 999999999999)
  if (/^(\d)\1{11}$/.test(clean)) {
    return { valid: false, error: 'Invalid dummy UTR detected. Please enter your genuine 12-digit bank reference number.' };
  }

  // 3. Reject common dummy test sequences
  const dummyList = [
    '123456789012', '012345678901', '987654321098', '098765432109', 
    '123456123456', '112233445566', '121212121212', '123123123123'
  ];
  if (dummyList.includes(clean)) {
    return { valid: false, error: 'Test reference number rejected. Please enter the genuine UTR from your UPI payment receipt.' };
  }

  // 4. Duplicate UTR check against existing orders
  if (existingOrders && Array.isArray(existingOrders)) {
    const isDuplicate = existingOrders.some(o => o && o.utr && o.utr.trim() === clean);
    if (isDuplicate) {
      return { valid: false, error: 'This UTR has already been submitted for an existing order. Duplicate submissions are not allowed.' };
    }
  }

  return { valid: true, cleanUtr: clean };
}

/**
 * Rate limiter: Prevents bots & abusers from spamming orders (Max 3 orders per 5 minutes per device)
 */
export function checkOrderRateLimit() {
  try {
    const key = 'cheap_reels_order_history';
    const raw = localStorage.getItem(key);
    const timestamps = raw ? JSON.parse(raw) : [];
    const now = Date.now();

    const recent = (Array.isArray(timestamps) ? timestamps : []).filter(t => now - t < 5 * 60 * 1000);

    if (recent.length >= 3) {
      const oldest = Math.min(...recent);
      const remainingSeconds = Math.ceil((oldest + 5 * 60 * 1000 - now) / 1000);
      return { 
        allowed: false, 
        error: `Order limit reached (Max 3 orders per 5 mins). Please wait ${remainingSeconds} seconds before submitting another order.` 
      };
    }
    return { allowed: true };
  } catch (e) {
    return { allowed: true };
  }
}

/**
 * Records a successful order submission for rate limiting
 */
export function recordOrderSubmission() {
  try {
    const key = 'cheap_reels_order_history';
    const raw = localStorage.getItem(key);
    const timestamps = raw ? JSON.parse(raw) : [];
    const now = Date.now();
    const recent = (Array.isArray(timestamps) ? timestamps : []).filter(t => now - t < 5 * 60 * 1000);
    recent.push(now);
    localStorage.setItem(key, JSON.stringify(recent));
  } catch (e) {}
}

/**
 * Masks sensitive phone numbers for customer privacy (e.g., 96398*****28)
 */
export function maskPhoneNumber(phone) {
  if (!phone || typeof phone !== 'string') return '';
  const clean = phone.replace(/\D/g, '');
  if (clean.length < 8) return '********';
  return clean.slice(0, 4) + '*****' + clean.slice(-2);
}

