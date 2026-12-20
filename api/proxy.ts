import {
  handleIntent,
  handleBooking,
  handleReschedule,
  handleDispute,
  handleQuality,
  handleProviderDashboard,
  handleTranscribe,
  handleParse,
} from './_lib/workflows.js';
import {
  applyCors,
  getClientIp,
  allowApiCall,
  allowAiCall,
  validatePayload,
  AI_ENDPOINTS,
  allowAuthCall,
  isAllowedOrigin,
} from './_lib/security.js';
import { getAuthUser, isAuthConfigured, sendLoginCode, verifyLoginCode, refreshSession } from './_lib/auth.js';
import { getBookingById } from './_lib/supabase.js';

// Actions a provider (not the customer) takes on a booking.
const PROVIDER_ACTIONS = new Set(['provider_cancel']);


export default async function handler(req: any, res: any) {
  const originAllowed = applyCors(req, res, 'POST, OPTIONS');
  if (!originAllowed) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body' });
    }
  }
  body = body || {};

  const { endpoint, ...payload } = body;
  if (!endpoint || typeof endpoint !== 'string') {
    return res.status(400).json({ error: 'Endpoint is required' });
  }

  const ip = getClientIp(req);

  // Login endpoints: no session needed, strict per-IP limit.
  if (endpoint === 'auth-send-code' || endpoint === 'auth-verify-code' || endpoint === 'auth-refresh') {
    if (!allowAuthCall(ip)) {
      res.setHeader('Retry-After', '60');
      return res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
    }
    try {
      const result =
        endpoint === 'auth-send-code'
          ? await sendLoginCode(
              payload.email,
              // Only send links back to our own site or its preview deployments.
              typeof req.headers?.origin === 'string' && /^https:\/\//.test(req.headers.origin) && isAllowedOrigin(req.headers.origin)
                ? `${req.headers.origin}/`
                : 'https://gharfix-eight.vercel.app/'
            )
          : endpoint === 'auth-verify-code'
          ? await verifyLoginCode(payload.email, payload.code)
          : await refreshSession(payload.refresh_token);
      return res.status(200).json(result);
    } catch (error) {
      console.error('[API /api/proxy] auth error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  // Everything else needs a signed-in user. The verified email replaces any email the app sends.
  if (isAuthConfigured()) {
    const user = await getAuthUser(req);
    if (!user) return res.status(401).json({ error: 'Please log in again.', code: 'auth_required' });
    payload.user_email = user.email;

    // Customers can only act on their own bookings.
    const bookingId = typeof payload.booking_id === 'string' ? payload.booking_id : '';
    if (bookingId && !PROVIDER_ACTIONS.has(payload.action) && endpoint !== 'khadmat-provider-dashboard') {
      const booking = await getBookingById(bookingId);
      if (booking && booking.user_email && booking.user_email.toLowerCase() !== user.email) {
        return res.status(403).json({ error: 'This booking belongs to another account.' });
      }
    }
  }

  if (!allowApiCall(ip) || (AI_ENDPOINTS.has(endpoint) && !allowAiCall(ip))) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }

  const invalid = validatePayload(endpoint, payload);
  if (invalid) {
    return res.status(400).json({ error: invalid });
  }

  try {
    let result: any;
    switch (endpoint) {
      case 'khadmat-intent':
      case 'khadmat-provider-match':
        result = await handleIntent(payload);
        break;
      case 'khadmat-booking':
        result = await handleBooking(payload);
        break;
      case 'khadmat-reschedule':
        result = await handleReschedule(payload);
        break;
      case 'khadmat-dispute':
        result = await handleDispute(payload);
        break;
      case 'khadmat-quality':
        result = await handleQuality(payload);
        break;
      case 'khadmat-provider-dashboard':
        result = await handleProviderDashboard(payload);
        break;
      case 'khadmat-parse':
        result = await handleParse(payload);
        break;
      case 'khadmat-transcribe':
        result = await handleTranscribe(payload);
        break;
      default:
        return res.status(404).json({ error: `Unknown endpoint: ${endpoint}` });
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error(`[API /api/proxy] Error in ${endpoint}:`, error);
    // Do not send internal error details to the browser.
    return res.status(500).json({ error: 'Internal server error' });
  }
}
