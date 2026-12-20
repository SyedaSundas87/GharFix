// Email-code login through Supabase Auth, done on the server so the app never
// needs a Supabase key. The app sends the access token on every API call; the
// server checks it with Supabase and uses the verified email, not what the app says.

const g = globalThis as any;
const tokenCache: Map<string, { user: AuthUser; expires: number }> = (g.__gharfixTokenCache ||= new Map());

export interface AuthUser {
  id: string;
  email: string;
}

function authConfig() {
  const url = (process.env.SUPABASE_URL || '').trim().replace(/\/$/, '');
  // Public anon key is the right key for user-facing auth calls.
  const anon = (process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return { url, anon };
}

export function isAuthConfigured(): boolean {
  const { url, anon } = authConfig();
  return Boolean(url && anon);
}

async function authFetch(path: string, body: any, query = ''): Promise<{ ok: boolean; status: number; json: any }> {
  const { url, anon } = authConfig();
  const res = await fetch(`${url}/auth/v1/${path}${query}`, {
    method: 'POST',
    headers: { apikey: anon, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  let json: any = null;
  try {
    json = await res.json();
  } catch {
    /* empty body */
  }
  return { ok: res.ok, status: res.status, json };
}

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[a-z]{2,}$/i;

/**
 * Emails a sign-in link (Supabase's built-in email). Tapping it opens the app at
 * `redirectTo`, with the session in the URL fragment.
 */
export async function sendLoginCode(email: string, redirectTo?: string) {
  const clean = String(email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(clean)) return { status: 'validation_error', message: 'Please enter a valid email address.' };
  const query = redirectTo ? `?redirect_to=${encodeURIComponent(redirectTo)}` : '';
  const r = await authFetch('otp', { email: clean, create_user: true }, query);
  if (r.ok) {
    return {
      status: 'code_sent',
      message: `We emailed a sign-in link to ${clean}. Open it on this device to log in.`,
    };
  }
  if (r.status === 429) {
    return { status: 'rate_limited', message: 'Too many codes sent. Please wait a few minutes and try again.' };
  }
  console.warn('[auth] otp failed', r.status, r.json?.msg || r.json?.error_description);
  return { status: 'error', message: 'Could not send the code right now. Please try again.' };
}

function sessionOut(json: any) {
  return {
    status: 'signed_in',
    access_token: json.access_token,
    refresh_token: json.refresh_token,
    expires_at: Math.floor(Date.now() / 1000) + Number(json.expires_in || 3600),
    user: { id: json.user?.id, email: json.user?.email },
  };
}

export async function verifyLoginCode(email: string, code: string) {
  const clean = String(email || '').trim().toLowerCase();
  const token = String(code || '').replace(/\D/g, '');
  if (!EMAIL_RE.test(clean) || token.length < 6) {
    return { status: 'validation_error', message: 'Please enter the 6-digit code from the email.' };
  }
  const r = await authFetch('verify', { type: 'email', email: clean, token });
  if (r.ok && r.json?.access_token) return sessionOut(r.json);
  return { status: 'invalid_code', message: 'That code is wrong or has expired. Please request a new one.' };
}

export async function refreshSession(refreshToken: string) {
  if (!refreshToken) return { status: 'signed_out' };
  const r = await authFetch('token?grant_type=refresh_token', { refresh_token: refreshToken });
  if (r.ok && r.json?.access_token) return sessionOut(r.json);
  return { status: 'signed_out' };
}

/** Returns the signed-in user for a request, or null. */
export async function getAuthUser(req: any): Promise<AuthUser | null> {
  const header = String(req.headers?.authorization || '');
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || token.length > 4096) return null;

  const now = Date.now();
  const cached = tokenCache.get(token);
  if (cached && cached.expires > now) return cached.user;

  const { url, anon } = authConfig();
  if (!url || !anon) return null;
  try {
    const res = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anon, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const json: any = await res.json();
    if (!json?.id || !json?.email) return null;
    const user = { id: json.id, email: String(json.email).toLowerCase() };
    tokenCache.set(token, { user, expires: now + 5 * 60_000 });
    if (tokenCache.size > 2000) {
      for (const [k, v] of tokenCache) if (v.expires <= now) tokenCache.delete(k);
    }
    return user;
  } catch {
    return null;
  }
}
