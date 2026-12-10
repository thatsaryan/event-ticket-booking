const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = {
    'Content-Type': 'application/json',
  };

  const activeToken = token ?? localStorage.getItem('auth_token');
  if (activeToken) {
    headers.Authorization = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
    error: 'INVALID_RESPONSE',
  }));

  if (response.status === 401 && onUnauthorized && !path.startsWith('/auth/login')) {
    onUnauthorized();
  }

  if (!response.ok || !payload.success) {
    const err = new Error(payload.message || 'Request failed');
    err.status = response.status;
    err.code = payload.error;
    throw err;
  }

  return payload;
}
