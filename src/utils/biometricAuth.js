// WebAuthn Platform Biometric / Screen Lock Authentication Utility for Admin Console
// Supports Android Fingerprint/Screen Lock, Windows Hello, macOS Touch ID, iOS Face ID / Touch ID

import { storeAdminAuthToken } from './security';

const BIOMETRIC_STORAGE_KEY = 'cheap_reels_admin_biometric_v1';

function bufToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuf(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function getDeviceLabel() {
  if (typeof navigator === 'undefined') return 'This Device';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'Android Biometric / Screen Lock';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone / iPad Face ID / Touch ID';
  if (/Windows/i.test(ua)) return 'Windows Hello / Fingerprint / PIN';
  if (/Mac/i.test(ua)) return 'Mac Touch ID / Screen Lock';
  return 'Device Screen Lock / Biometric';
}

export function isBiometricSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.isSecureContext &&
      typeof window.PublicKeyCredential !== 'undefined' &&
      navigator.credentials &&
      typeof navigator.credentials.create === 'function' &&
      typeof navigator.credentials.get === 'function' &&
      window.crypto &&
      window.crypto.subtle
  );
}

export async function isPlatformAuthenticatorAvailable() {
  if (!isBiometricSupported()) return false;
  try {
    if (typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
    return false;
  } catch {
    return false;
  }
}

export function getRegisteredBiometricInfo() {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(BIOMETRIC_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.rawIdB64 || !parsed.encryptedTokenB64 || !parsed.ivB64 || !parsed.saltB64) {
      return null;
    }
    // Scope credential to current rpId (hostname)
    if (parsed.rpId && parsed.rpId !== window.location.hostname) {
      return null;
    }
    return {
      registered: true,
      deviceLabel: parsed.deviceLabel || getDeviceLabel(),
      createdAt: parsed.createdAt || null,
      rpId: parsed.rpId || window.location.hostname
    };
  } catch {
    return null;
  }
}

export function clearRegisteredBiometric() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(BIOMETRIC_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

async function deriveAesKeyFromRawId(rawIdBuffer, saltBytes) {
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    rawIdBuffer,
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Registers device fingerprint / screen lock via WebAuthn and binds the verified admin SHA-256 token.
 */
export async function registerAdminBiometric(verifiedAdminToken) {
  if (!isBiometricSupported()) {
    return { success: false, error: 'Biometric / Screen Lock WebAuthn is not supported in this browser.' };
  }
  if (!verifiedAdminToken || typeof verifiedAdminToken !== 'string') {
    return { success: false, error: 'Verified admin token is required before enabling biometric login.' };
  }

  try {
    const rpId = window.location.hostname;
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const userId = window.crypto.getRandomValues(new Uint8Array(16));

    const credential = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'Cheap Reels Admin Console',
          id: rpId
        },
        user: {
          id: userId,
          name: 'admin@cheapreels.in',
          displayName: 'Cheap Reels Admin'
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' },   // ES256
          { alg: -257, type: 'public-key' }  // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred'
        },
        timeout: 60000,
        attestation: 'none'
      }
    });

    if (!credential || !credential.rawId) {
      return { success: false, error: 'Device did not return a valid biometric credential.' };
    }

    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const aesKey = await deriveAesKeyFromRawId(credential.rawId, salt);
    const encodedToken = new TextEncoder().encode(verifiedAdminToken.trim());
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      encodedToken
    );

    const deviceLabel = getDeviceLabel();
    const record = {
      version: 1,
      credentialIdB64: bufToBase64(credential.rawId),
      rawIdB64: bufToBase64(credential.rawId),
      encryptedTokenB64: bufToBase64(encryptedBuffer),
      ivB64: bufToBase64(iv),
      saltB64: bufToBase64(salt),
      rpId,
      deviceLabel,
      createdAt: Date.now()
    };

    localStorage.setItem(BIOMETRIC_STORAGE_KEY, JSON.stringify(record));
    return { success: true, deviceLabel };
  } catch (err) {
    const cancelled = err?.name === 'NotAllowedError' || err?.name === 'AbortError';
    return {
      success: false,
      cancelled,
      error: cancelled
        ? 'Fingerprint / screen lock setup was cancelled.'
        : err?.message || 'Failed to register device biometric.'
    };
  }
}

/**
 * Prompts OS Fingerprint / Screen Lock via WebAuthn and unlocks the bound admin auth token.
 */
export async function authenticateWithBiometric(expectedHash) {
  if (!isBiometricSupported()) {
    return { success: false, error: 'Biometric login is not supported in this browser.' };
  }

  let record = null;
  try {
    const raw = localStorage.getItem(BIOMETRIC_STORAGE_KEY);
    if (raw) record = JSON.parse(raw);
  } catch {
    record = null;
  }

  if (!record || !record.rawIdB64 || !record.encryptedTokenB64 || !record.ivB64 || !record.saltB64) {
    return { success: false, error: 'Fingerprint / screen lock is not set up on this device yet.' };
  }

  if (record.rpId && record.rpId !== window.location.hostname) {
    return { success: false, error: 'Biometric credential belongs to a different domain.' };
  }

  try {
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const allowIdBuf = base64ToBuf(record.rawIdB64);

    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge,
        rpId: window.location.hostname,
        allowCredentials: [
          {
            id: allowIdBuf,
            type: 'public-key',
            transports: ['internal']
          }
        ],
        userVerification: 'required',
        timeout: 60000
      }
    });

    if (!assertion || !assertion.rawId) {
      return { success: false, error: 'Biometric verification did not complete.' };
    }

    const returnedIdB64 = bufToBase64(assertion.rawId);
    if (returnedIdB64 !== record.rawIdB64) {
      return { success: false, error: 'Biometric credential mismatch.' };
    }

    const salt = new Uint8Array(base64ToBuf(record.saltB64));
    const iv = new Uint8Array(base64ToBuf(record.ivB64));
    const encryptedBuf = base64ToBuf(record.encryptedTokenB64);
    const aesKey = await deriveAesKeyFromRawId(assertion.rawId, salt);

    const decryptedBuf = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      encryptedBuf
    );
    const token = new TextDecoder().decode(decryptedBuf).trim();

    if (!token || !/^[a-f0-9]{64}$/i.test(token)) {
      clearRegisteredBiometric();
      return { success: false, error: 'Stored biometric token is invalid. Please log in with passcode once.' };
    }

    if (expectedHash && typeof expectedHash === 'string' && expectedHash.trim()) {
      const normalizedExpected = expectedHash.trim().toLowerCase();
      // Only enforce hash comparison when expectedHash is already a 64-char SHA-256 hex
      if (/^[a-f0-9]{64}$/i.test(normalizedExpected) && token.toLowerCase() !== normalizedExpected) {
        clearRegisteredBiometric();
        return {
          success: false,
          passcodeChanged: true,
          error: 'Admin passcode was changed. Please log in once with your new passcode to re-link Fingerprint.'
        };
      }
    }

    storeAdminAuthToken(token);
    return { success: true, token };
  } catch (err) {
    const cancelled = err?.name === 'NotAllowedError' || err?.name === 'AbortError';
    return {
      success: false,
      cancelled,
      error: cancelled
        ? 'Fingerprint / screen lock prompt was cancelled. Try again or use passcode.'
        : err?.message || 'Fingerprint verification failed.'
    };
  }
}
