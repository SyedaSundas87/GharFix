import { isSupabaseConfigured } from './_lib/supabase.js';
import { applyCors } from './_lib/security.js';

export default function handler(req: any, res: any) {
  if (!applyCors(req, res, 'GET, OPTIONS')) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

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
