const STORAGE_KEY = 'bms_backend_url';
export const PERMANENT_BACKEND_URL = 'https://manya.tail616ef0.ts.net';
export const DEFAULT_NATIVE_BACKEND = PERMANENT_BACKEND_URL;

export function normalizeApiUrl(raw) {
  return String(raw || '').trim().replace(/\/+$/, '');
}

export function isNativeApp() {
  try {
    return Boolean(typeof window !== 'undefined' && window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  } catch (_) {
    return false;
  }
}

export function getApiBaseUrl() {
  try {
    const custom = normalizeApiUrl(localStorage.getItem(STORAGE_KEY));
    if (custom) {
      return custom;
    }
  } catch (_) {}

  const envUrl = normalizeApiUrl(import.meta?.env?.VITE_API_URL);
  if (envUrl) return envUrl;

  // On Native Android / iOS APK, route to the permanent public HTTPS server by default
  if (isNativeApp()) {
    return PERMANENT_BACKEND_URL;
  }

  // Universal Web & Wi-Fi Resolution:
  // Works on ANY IP address, any local Wi-Fi network, localhost, or cloud domain
  if (typeof window !== 'undefined' && window.location) {
    const { origin, hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    // Any browser session (Wi-Fi IP, custom college domain, or cloud tunnel)
    if (origin && origin.startsWith('http')) {
      return origin;
    }
  }

  return PERMANENT_BACKEND_URL;
}

export function setApiBaseUrl(url) {
  const clean = normalizeApiUrl(url);
  if (clean) {
    localStorage.setItem(STORAGE_KEY, clean);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  return getApiBaseUrl();
}

export async function apiFetch(path, options = {}) {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  try {
    return await fetch(`${base}${normalizedPath}`, options);
  } catch (err) {
    if (!isNativeApp() && base === 'http://localhost:5000') {
      return await fetch(`http://127.0.0.1:5000${normalizedPath}`, options);
    }
    throw err;
  }
}
