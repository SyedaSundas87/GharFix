import { getApiUrl } from './api';
import { authHeaders } from './session';

export interface AiParseResult {
  service_types: string[];
  city: string | null;
  area: string | null;
}

/**
 * Asks the server's Gemini backup parser to read a message the rule-based
 * parser couldn't understand. Returns null when nothing usable came back.
 * The server only returns services, cities and areas from the app's known lists.
 */
export async function aiParse(text: string): Promise<AiParseResult | null> {
  if (text.trim().split(/\s+/).length < 2) return null;
  try {
    const res = await fetch(getApiUrl('/api/proxy'), {
      method: 'POST',
      headers: await authHeaders(),
      body: JSON.stringify({ endpoint: 'khadmat-parse', raw_message: text }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.status !== 'parsed' || !Array.isArray(json.service_types) || json.service_types.length === 0) return null;
    return { service_types: json.service_types, city: json.city ?? null, area: json.area ?? null };
  } catch {
    return null;
  }
}
