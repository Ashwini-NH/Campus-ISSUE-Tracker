const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// One fetch wrapper for the whole app: sets JSON and auth headers, and converts API errors into thrown Errors
// that carry the server's message and field-level details.
export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  // 204 No Content has no body to parse.
  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    const err = new Error(data?.error?.message || `Request failed (${res.status})`);
    err.details = data?.error?.details || [];
    err.status = res.status;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  demo: () => request('/auth/demo', { method: 'POST' }),
  me: (token) => request('/auth/me', { token }),
};

export const issueApi = {
  // Drop empty filters so the query string stays clean (no "status=" entries).
  list: (token, params) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value != null));
    return request(`/issues?${new URLSearchParams(clean)}`, { token });
  },
  stats: (token) => request('/issues/stats', { token }),
  create: (token, body) => request('/issues', { method: 'POST', body, token }),
  update: (token, id, body) => request(`/issues/${id}`, { method: 'PATCH', body, token }),
  remove: (token, id) => request(`/issues/${id}`, { method: 'DELETE', token }),
};
