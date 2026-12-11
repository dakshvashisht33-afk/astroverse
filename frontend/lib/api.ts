import axios, { AxiosError } from 'axios';

export const TOKEN_KEY = 'token';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000',
  headers: { 'Content-Type': 'application/json' },
  // The free Render server sleeps when idle and needs up to ~60 s to wake,
  // so allow for that before failing visibly.
  timeout: 90000,
});

let woken = false;
/** Pings the backend once per visit so a sleeping server starts waking before it's needed. */
export function wakeServer() {
  if (woken || typeof window === 'undefined') return;
  woken = true;
  api.get('/health', { timeout: 90000 }).catch(() => { woken = false; });
}

// Attach the login token to every request.
api.interceptors.request.use((config) => {
  const token = typeof window === 'undefined' ? null : getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
}

/** Only allow redirects back into this app after login. */
export const safeNext = (next: string | null) =>
  next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/auth') ? next : '/dashboard';

/** True when the backend could not be reached at all (as opposed to returning an error). */
export const isOffline = (err: unknown) => err instanceof AxiosError && !err.response;

/** True when the server rejected the login token. */
export const isUnauthorized = (err: unknown) => err instanceof AxiosError && err.response?.status === 401;

/** Turns any API error into one readable sentence. */
export const errorMessage = (err: unknown, fallback = 'Something went wrong. Please try again.') => {
  if (err instanceof AxiosError) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    // FastAPI validation errors arrive as a list of { loc, msg }.
    if (Array.isArray(detail) && detail.length) {
      return detail
        .map((d: { loc?: unknown[]; msg?: string }) => {
          const field = Array.isArray(d.loc) ? String(d.loc[d.loc.length - 1]) : '';
          const msg = (d.msg || '').replace(/^value is not a valid email address: /i, '');
          return field && field !== 'body' ? `${field[0].toUpperCase()}${field.slice(1)}: ${msg}` : msg;
        })
        .join(' ');
    }
    if (err.code === 'ECONNABORTED') return 'The server is still waking up. Please wait a few seconds and try again.';
    if (!err.response) return 'Can’t reach the AstroVerse server right now. Please try again in a moment.';
  }
  return fallback;
};

export default api;
