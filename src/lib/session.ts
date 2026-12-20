import { getApiUrl } from './api';

/**
 * Login session (Supabase Auth, via our own API). The access token is sent on
 * every API call; the server checks it and uses the verified email.
 */
interface Session {
  access_token: string;
  refresh_token: string;
  expires_at: number; // unix seconds
  email: string;
}

const KEY = 'gharfix_session';
export const AUTH_REQUIRED_EVENT = 'gharfix:auth-required';

export function getSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function saveSession(s: Session) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

async function post(body: any): Promise<any> {
  const res = await fetch(getApiUrl('/api/proxy'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { status: 'error', message: json?.error || 'Something went wrong. Please try again.' };
  return json;
}

export async function sendLoginCode(email: string): Promise<{ ok: boolean; message: string }> {
  const r = await post({ endpoint: 'auth-send-code', email });
  return { ok: r.status === 'code_sent', message: r.message || 'Could not send the code.' };
}

export async function verifyLoginCode(email: string, code: string): Promise<{ ok: boolean; message: string; email?: string }> {
  const r = await post({ endpoint: 'auth-verify-code', email, code });
  if (r.status === 'signed_in' && r.access_token) {
    saveSession({ access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at, email: r.user?.email || email });
    return { ok: true, message: 'Signed in', email: r.user?.email || email };
  }
  return { ok: false, message: r.message || 'That code did not work.' };
}

let refreshing: Promise<Session | null> | null = null;

/** A valid access token, refreshed if it expires within a minute. */
export async function getAccessToken(): Promise<string | null> {
  const s = getSession();
  if (!s) return null;
  if (s.expires_at - 60 > Date.now() / 1000) return s.access_token;
  refreshing ||= (async () => {
    const r = await post({ endpoint: 'auth-refresh', refresh_token: s.refresh_token });
    if (r.status === 'signed_in' && r.access_token) {
      const next = { access_token: r.access_token, refresh_token: r.refresh_token, expires_at: r.expires_at, email: s.email };
      saveSession(next);
      return next;
    }
    clearSession();
    return null;
  })().finally(() => {
    refreshing = null;
  });
  const next = await refreshing;
  return next?.access_token ?? null;
}

/** Headers for API calls, with the login token when there is one. */
export async function authHeaders(): Promise<Record<string, string>> {
  const token = await getAccessToken();
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

/** Reads the session from a sign-in link (#access_token=...) and cleans the URL. */
function captureSessionFromLink() {
  if (typeof window === 'undefined' || !window.location.hash.includes('access_token=')) return;
  const params = new URLSearchParams(window.location.hash.slice(1));
  const access = params.get('access_token');
  const refresh = params.get('refresh_token');
  if (access && refresh) {
    let email = '';
    try {
      const payload = JSON.parse(atob(access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      email = String(payload.email || '');
    } catch {
      /* unreadable token */
    }
    const expiresAt = Number(params.get('expires_at')) || Math.floor(Date.now() / 1000) + Number(params.get('expires_in') || 3600);
    saveSession({ access_token: access, refresh_token: refresh, expires_at: expiresAt, email });
  }
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}
captureSessionFromLink();

// Any API call that comes back 401 sends the user to the login screen.
if (typeof window !== 'undefined' && !(window as any).__gharfixFetchPatched) {
  (window as any).__gharfixFetchPatched = true;
  const original = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const res = await original(...args);
    const url = typeof args[0] === 'string' ? args[0] : (args[0] as any)?.url || '';
    if (res.status === 401 && String(url).includes('/api/proxy')) {
      clearSession();
      window.dispatchEvent(new Event(AUTH_REQUIRED_EVENT));
    }
    return res;
  };
}
