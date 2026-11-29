const STORAGE_KEY = 'fixnear_auth_v1';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

function apiUrl(path) {
  return path.startsWith('http') ? path : `${API_BASE}${path}`;
}

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(data) {
  if (!data) {
    localStorage.removeItem(STORAGE_KEY);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
}

let refreshPromise = null;

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise;

  const stored = getStoredAuth();
  if (!stored?.refreshToken) return null;

  refreshPromise = (async () => {
    try {
      const res = await fetch(apiUrl('/api/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored.refreshToken }),
      });
      if (!res.ok) {
        setStoredAuth(null);
        return null;
      }
      const data = await res.json();
      const updated = {
        ...stored,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      };
      setStoredAuth(updated);
      return updated.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiFetch(path, options = {}) {
  const stored = getStoredAuth();
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  };

  if (stored?.accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${stored.accessToken}`;
  }

  let res = await fetch(apiUrl(path), { ...options, headers });

  if (res.status === 401 && stored?.refreshToken && !options._retried) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await fetch(apiUrl(path), {
        ...options,
        _retried: true,
        headers: {
          ...headers,
          Authorization: `Bearer ${newToken}`,
        },
      });
    }
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}
