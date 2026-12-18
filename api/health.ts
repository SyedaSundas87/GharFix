import { isSupabaseConfigured } from './_lib/supabase';

export default function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', req.headers?.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  return res.status(200).json({
    status: 'ok',
    backend: 'vercel-serverless',
    database: isSupabaseConfigured() ? 'supabase' : 'local_fallback',
    timestamp: new Date().toISOString(),
  });
}
