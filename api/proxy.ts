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
} from './_lib/security.js';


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
