// Request hardening shared by every API route: CORS allowlist, input limits and rate limits.
//
// Rate limits here are kept in the memory of each serverless instance. They stop casual
// abuse and runaway loops, but a determined attacker hitting many instances can get past
// them. Phase 5 moves the counters into Supabase so the limits hold across all instances.

const STATIC_ALLOWED_ORIGINS = new Set([
  'https://gharfix-eight.vercel.app',
  'https://localhost', // Capacitor Android WebView
  'capacitor://localhost', // Capacitor iOS WebView
  'http://localhost',
  'http://localhost:3000',
  'http://localhost:5173',
]);

// Preview deployments of this project, e.g. gharfix-abc123-sundas-naseems-projects.vercel.app
const PREVIEW_ORIGIN = /^https:\/\/gharfix-[a-z0-9-]+-sundas-naseems-projects\.vercel\.app$/;

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true; // same-origin requests and native apps send no Origin header
  return STATIC_ALLOWED_ORIGINS.has(origin) || PREVIEW_ORIGIN.test(origin);
}

/** Sets CORS headers only for allowed origins. Returns false when the origin is not allowed. */
export function applyCors(req: any, res: any, methods = 'GET, POST, OPTIONS'): boolean {
  const origin: string | undefined = req.headers?.origin;
  res.setHeader('Vary', 'Origin');
  if (!isAllowedOrigin(origin)) return false;
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', methods);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Max-Age', '86400');
  return true;
}

export function getClientIp(req: any): string {
  const fwd = String(req.headers?.['x-forwarded-for'] || '');
  return (fwd.split(',')[0] || req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown').trim();
}

// ─── Rate limiting ────────────────────────────────────────────────────────────

type Bucket = { count: number; resetAt: number };
const g = globalThis as any;
const buckets: Map<string, Bucket> = (g.__gharfixRateBuckets ||= new Map());

/** Fixed-window counter. Returns true when the call is allowed. */
function hit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** General limit for every API call from one IP. */
export function allowApiCall(ip: string): boolean {
  return hit(`api:${ip}`, 60, MINUTE);
}

/** Login code requests and checks: slows down guessing and email spam. */
export function allowAuthCall(ip: string): boolean {
  return hit(`auth:min:${ip}`, 5, MINUTE) && hit(`auth:hour:${ip}`, 30, HOUR);
}

/** Limits for anything that may spend Gemini quota. */
export function allowAiCall(ip: string): boolean {
  return hit(`ai:min:${ip}`, 6, MINUTE) && hit(`ai:hour:${ip}`, 30, HOUR);
}

/** App-wide daily ceiling on Gemini calls. When it is reached the app uses its rule-based parser. */
export function allowGeminiGlobally(): boolean {
  const cap = Number(process.env.GEMINI_DAILY_CAP || 300);
  return hit('gemini:global:day', cap, DAY);
}

// ─── Input limits ─────────────────────────────────────────────────────────────

export const LIMITS = {
  textChars: 600, // raw_message, review, custom_reason
  audioBase64Chars: 1_500_000, // about 1.1 MB of audio, roughly 30-60 seconds of compressed speech
  imagesPerFeedback: 4,
  imageBase64Chars: 900_000, // about 650 KB per image after compression in the browser
};

const TEXT_FIELDS = ['raw_message', 'review', 'custom_reason', 'transcript_text', 'cancellation_reason_by_provider'];

/** Returns an error message when the payload breaks a limit, otherwise null. Trims long text in place. */
export function validatePayload(endpoint: string, payload: any): string | null {
  for (const f of TEXT_FIELDS) {
    if (payload[f] != null) {
      if (typeof payload[f] !== 'string') return `${f} must be text.`;
      payload[f] = payload[f].slice(0, LIMITS.textChars);
    }
  }
  if (endpoint === 'khadmat-transcribe') {
    const a = payload.audio_base64;
    if (typeof a !== 'string' || a.length === 0) return 'No audio received.';
    if (a.length > LIMITS.audioBase64Chars) return 'Voice note is too long. Please keep it under 30 seconds.';
  }
  if (payload.image_base64_array != null) {
    const imgs = payload.image_base64_array;
    if (!Array.isArray(imgs)) return 'image_base64_array must be a list.';
    if (imgs.length > LIMITS.imagesPerFeedback) return `Please attach at most ${LIMITS.imagesPerFeedback} photos.`;
    for (const img of imgs) {
      if (typeof img !== 'string' || !/^data:(image|video)\//.test(img)) return 'Only image or video attachments are allowed.';
      if (img.length > LIMITS.imageBase64Chars) return 'One of the photos is too large. Please use a smaller photo.';
    }
  }
  return null;
}

export const AI_ENDPOINTS = new Set(['khadmat-intent', 'khadmat-provider-match', 'khadmat-transcribe', 'khadmat-parse']);
