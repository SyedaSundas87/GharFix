import {
  handleIntent,
  handleBooking,
  handleReschedule,
  handleDispute,
  handleQuality,
  handleProviderDashboard,
  handleTranscribe,
} from './_lib/workflows';

const ALLOWED_ORIGINS = [
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
  'http://localhost:3000',
  'http://localhost:5173',
];

export function applyCors(req: any, res: any) {
  const origin = req.headers?.origin;
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', origin || '*');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.setHeader('Access-Control-Max-Age', '86400');
}

export default async function handler(req: any, res: any) {
  applyCors(req, res);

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
  if (!endpoint) {
    return res.status(400).json({ error: 'Endpoint is required' });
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
      case 'khadmat-transcribe':
        result = await handleTranscribe(payload);
        break;
      default:
        return res.status(404).json({ error: `Unknown endpoint: ${endpoint}` });
    }

    return res.status(200).json(result);
  } catch (error: any) {
    console.error(`[API /api/proxy] Error in ${endpoint}:`, error);
    return res.status(500).json({
      error: 'Internal server error',
      details: error?.message || 'Unknown failure',
    });
  }
}
