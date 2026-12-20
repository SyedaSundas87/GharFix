import { SEED_PROVIDERS, ProviderRecord } from './catalog.js';

export interface BookingRow {
  booking_id: string;
  provider_id: string;
  provider_name: string;
  service_type: string;
  location: string;
  booking_date: string;
  slot: string;
  slot_label?: string;
  price_pkr: number;
  final_price_pkr?: number;
  user_name?: string;
  user_email?: string;
  status: string;
  tracking_stage?: string;
  cancellation_reason?: string;
  rescheduled_from?: string;
  created_at?: string;
}

export interface DisputeRow {
  dispute_id: string;
  booking_id: string;
  provider_id: string;
  provider_name: string;
  dispute_type: string;
  custom_reason?: string;
  user_email?: string;
  status: string;
  customer_message: string;
}

export interface FeedbackRow {
  booking_id: string;
  provider_id: string;
  user_email?: string;
  rating: number;
  review?: string;
  transcript_text?: string;
  image_count?: number;
  evidence_media_ids?: string[];
  escalated?: boolean;
}

export interface WaitlistRow {
  waitlist_id: string;
  provider_id: string;
  provider_name: string;
  service_type: string;
  location: string;
  booking_date: string;
  slot: string;
  user_name?: string;
  user_email?: string;
  status: 'waiting' | 'promoted' | 'cancelled';
  created_at: string;
}

export interface EvidenceMediaRow {
  media_id: string;
  booking_id: string;
  provider_id: string;
  mime_type: string;
  data_url: string;
  uploaded_at: string;
}

export interface RefundRow {
  refund_id: string;
  booking_id: string;
  provider_id: string;
  user_email?: string;
  amount_pkr: number;
  reason: string;
  method: string;
  status: 'approved' | 'processed';
  created_at: string;
}

export interface BlacklistEntry {
  provider_id: string;
  provider_name: string;
  reason: string;
  dispute_id?: string;
  blacklisted_at: string;
}

// ─── In-Memory Fallback Store (used if Supabase env vars are not configured) ─
const globalMemory = globalThis as unknown as {
  __khidmatgarMemStore?: {
    providers: ProviderRecord[];
    bookings: BookingRow[];
    disputes: DisputeRow[];
    feedback: FeedbackRow[];
    waitlists: WaitlistRow[];
    evidenceMedia: EvidenceMediaRow[];
    refunds: RefundRow[];
    blacklist: BlacklistEntry[];
  };
};

if (!globalMemory.__khidmatgarMemStore) {
  globalMemory.__khidmatgarMemStore = {
    providers: SEED_PROVIDERS.map((p) => ({ ...p })),
    bookings: [],
    disputes: [],
    feedback: [],
    waitlists: [],
    evidenceMedia: [],
    refunds: [],
    blacklist: [],
  };
}

export const memStore = globalMemory.__khidmatgarMemStore;

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, key };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key && !url.includes('YOUR_') && !key.includes('YOUR_'));
}

async function sbFetch<T = any>(
  table: string,
  options: {
    method?: string;
    query?: string;
    body?: any;
    prefer?: string;
  } = {}
): Promise<T | null> {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;

  const queryPart = options.query ? `?${options.query}` : '';
  const endpoint = `${url}/rest/v1/${table}${queryPart}`;
  const headers: Record<string, string> = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
  };
  if (options.prefer) {
    headers.Prefer = options.prefer;
  }

  try {
    const res = await fetch(endpoint, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
    if (!res.ok) {
      const errTxt = await res.text();
      console.warn(`[Supabase] ${options.method || 'GET'} ${table} failed (${res.status}): ${errTxt}`);
      return null;
    }
    const text = await res.text();
    return text ? (JSON.parse(text) as T) : ([] as unknown as T);
  } catch (err: any) {
    console.warn(`[Supabase] Network error on ${table}:`, err.message);
    return null;
  }
}

// ─── Data Access Operations (Supabase with automatic MemStore fallback) ──────

export async function listProviders(): Promise<ProviderRecord[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<ProviderRecord[]>('providers', { query: 'select=*' });
    if (rows && rows.length > 0) {
      return rows.map((r) => ({
        ...r,
        rating: Number(r.rating),
        reliability_score: Number(r.reliability_score),
        cancellation_rate: Number(r.cancellation_rate),
        availability_slots: Array.isArray(r.availability_slots) ? r.availability_slots : [],
      }));
    }
  }
  return memStore.providers;
}

export async function getProviderById(providerId: string): Promise<ProviderRecord | null> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<ProviderRecord[]>('providers', {
      query: `id=eq.${encodeURIComponent(providerId)}&select=*`,
    });
    if (rows && rows.length > 0) {
      const r = rows[0];
      return {
        ...r,
        rating: Number(r.rating),
        reliability_score: Number(r.reliability_score),
        cancellation_rate: Number(r.cancellation_rate),
        availability_slots: Array.isArray(r.availability_slots) ? r.availability_slots : [],
      };
    }
  }
  return memStore.providers.find((p) => p.id === providerId) || null;
}

export async function updateProviderStats(
  providerId: string,
  updates: Partial<Pick<ProviderRecord, 'rating' | 'review_count' | 'cancellation_rate'>>
): Promise<void> {
  const local = memStore.providers.find((p) => p.id === providerId);
  if (local) Object.assign(local, updates);

  if (isSupabaseConfigured()) {
    await sbFetch('providers', {
      method: 'PATCH',
      query: `id=eq.${encodeURIComponent(providerId)}`,
      body: updates,
      prefer: 'return=minimal',
    });
  }
}

export async function listBookingsByProviderAndDate(
  providerId: string,
  bookingDate: string
): Promise<BookingRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRow[]>('bookings', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&booking_date=eq.${encodeURIComponent(bookingDate)}&select=*`,
    });
    if (rows !== null) return rows;
  }
  return memStore.bookings.filter(
    (b) => b.provider_id === providerId && b.booking_date === bookingDate
  );
}

export async function listBookingsByProvider(providerId: string): Promise<BookingRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRow[]>('bookings', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&select=*&order=created_at.desc`,
    });
    if (rows !== null) return rows;
  }
  return memStore.bookings.filter((b) => b.provider_id === providerId);
}

export class SlotTakenError extends Error {
  constructor() {
    super('slot_taken');
    this.name = 'SlotTakenError';
  }
}

/**
 * Inserts a booking. Throws SlotTakenError when the database's double-booking
 * lock (unique provider/date/slot for active bookings) rejects it.
 */
export async function insertBooking(row: BookingRow): Promise<BookingRow> {
  if (isSupabaseConfigured()) {
    const { url, key } = getSupabaseConfig();
    try {
      const res = await fetch(`${url}/rest/v1/bookings`, {
        method: 'POST',
        headers: {
          apikey: key,
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(row),
      });
      if (res.status === 409) {
        throw new SlotTakenError();
      }
      if (!res.ok) {
        console.warn(`[Supabase] POST bookings failed (${res.status}): ${await res.text()}`);
      }
    } catch (err: any) {
      if (err instanceof SlotTakenError) throw err;
      console.warn('[Supabase] Network error on bookings:', err.message);
    }
  } else if (
    memStore.bookings.some(
      (b) =>
        b.provider_id === row.provider_id &&
        b.booking_date === row.booking_date &&
        b.slot === row.slot &&
        (b.status === 'confirmed' || b.status === 'rescheduled' || b.status === 'payment_pending')
    )
  ) {
    throw new SlotTakenError();
  }
  memStore.bookings.unshift(row);
  return row;
}

export async function updateBooking(
  bookingId: string,
  updates: Partial<BookingRow>
): Promise<void> {
  const local = memStore.bookings.find((b) => b.booking_id === bookingId);
  if (local) Object.assign(local, updates);

  if (isSupabaseConfigured()) {
    await sbFetch('bookings', {
      method: 'PATCH',
      query: `booking_id=eq.${encodeURIComponent(bookingId)}`,
      body: { ...updates, updated_at: new Date().toISOString() },
      prefer: 'return=minimal',
    });
  }
}

export async function insertDispute(row: DisputeRow): Promise<DisputeRow> {
  memStore.disputes.unshift(row);
  if (isSupabaseConfigured()) {
    await sbFetch('disputes', {
      method: 'POST',
      body: row,
      prefer: 'return=representation',
    });
  }
  return row;
}

export async function insertFeedback(row: FeedbackRow): Promise<FeedbackRow> {
  memStore.feedback.unshift(row);
  if (isSupabaseConfigured()) {
    await sbFetch('service_feedback', {
      method: 'POST',
      body: row,
      prefer: 'return=representation',
    });
  }
  return row;
}

export async function listFeedbackByProvider(providerId: string): Promise<FeedbackRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<FeedbackRow[]>('service_feedback', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&select=*`,
    });
    if (rows !== null) return rows;
  }
  return memStore.feedback.filter((f) => f.provider_id === providerId);
}

/** Releases wallet-payment holds older than `holdMins` so their slots open up again. */
export async function releaseExpiredPaymentHolds(holdMins: number): Promise<void> {
  const cutoff = new Date(Date.now() - holdMins * 60 * 1000).toISOString();
  for (const b of memStore.bookings) {
    if (b.status === 'payment_pending' && b.created_at && b.created_at < cutoff) b.status = 'payment_expired';
  }
  if (isSupabaseConfigured()) {
    await sbFetch('bookings', {
      method: 'PATCH',
      query: `status=eq.payment_pending&created_at=lt.${encodeURIComponent(cutoff)}`,
      body: { status: 'payment_expired', updated_at: new Date().toISOString() },
      prefer: 'return=minimal',
    });
  }
}

export async function getBookingById(bookingId: string): Promise<BookingRow | null> {
  if (!bookingId) return null;
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRow[]>('bookings', {
      query: `booking_id=eq.${encodeURIComponent(bookingId)}&select=*&limit=1`,
    });
    if (rows !== null) return rows[0] || null;
  }
  return memStore.bookings.find((b) => b.booking_id === bookingId) || null;
}

export async function listAllBookings(): Promise<BookingRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRow[]>('bookings', { query: 'select=*' });
    if (rows !== null) return rows;
  }
  return memStore.bookings;
}

export async function listBookingsByUserEmail(userEmail: string): Promise<BookingRow[]> {
  if (!userEmail) return [];
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRow[]>('bookings', {
      query: `user_email=eq.${encodeURIComponent(userEmail)}&select=*`,
    });
    if (rows !== null) return rows;
  }
  return memStore.bookings.filter((b) => (b.user_email || '').toLowerCase() === userEmail.toLowerCase());
}

export async function insertWaitlist(row: WaitlistRow): Promise<WaitlistRow> {
  if (!memStore.waitlists) memStore.waitlists = [];
  memStore.waitlists.push(row);
  if (isSupabaseConfigured()) {
    await sbFetch('waitlists', {
      method: 'POST',
      body: row,
      prefer: 'return=minimal',
    });
  }
  return row;
}

export async function promoteNextWaitlistEntry(
  providerId: string,
  bookingDate: string,
  slot: string
): Promise<WaitlistRow | null> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<WaitlistRow[]>('waitlists', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&booking_date=eq.${encodeURIComponent(bookingDate)}&slot=eq.${encodeURIComponent(slot)}&status=eq.waiting&order=created_at.asc&limit=1`,
    });
    if (rows && rows.length > 0) {
      const target = rows[0];
      await sbFetch('waitlists', {
        method: 'PATCH',
        query: `waitlist_id=eq.${encodeURIComponent(target.waitlist_id)}`,
        body: { status: 'promoted' },
        prefer: 'return=minimal',
      });
      target.status = 'promoted';
      return target;
    }
  }
  if (!memStore.waitlists) memStore.waitlists = [];
  const next = memStore.waitlists.find(
    (w) =>
      w.provider_id === providerId &&
      w.booking_date === bookingDate &&
      w.slot === slot &&
      w.status === 'waiting'
  );
  if (next) {
    next.status = 'promoted';
    return next;
  }
  return null;
}

const EVIDENCE_BUCKET = 'evidence';
const STORAGE_PREFIX = `storage://${EVIDENCE_BUCKET}/`;

/**
 * Saves a photo/video. With Supabase configured, the file goes to the private
 * "evidence" Storage bucket and the table only keeps its path.
 */
export async function insertEvidenceMedia(row: EvidenceMediaRow): Promise<EvidenceMediaRow> {
  if (!memStore.evidenceMedia) memStore.evidenceMedia = [];
  let saved = row;
  if (isSupabaseConfigured()) {
    const m = row.data_url.match(/^data:([\w.+-]+\/[\w.+-]+);base64,(.*)$/s);
    if (m) {
      const mime = m[1];
      const ext = (mime.split('/')[1] || 'bin').replace('quicktime', 'mov').replace('jpeg', 'jpg');
      const path = `${encodeURIComponent(row.booking_id)}/${row.media_id}.${ext}`;
      const { url, key } = getSupabaseConfig();
      try {
        const res = await fetch(`${url}/storage/v1/object/${EVIDENCE_BUCKET}/${path}`, {
          method: 'POST',
          headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': mime, 'x-upsert': 'false' },
          body: Buffer.from(m[2], 'base64'),
        });
        if (res.ok) {
          saved = { ...row, mime_type: mime, data_url: `${STORAGE_PREFIX}${path}` };
        } else {
          console.warn(`[Supabase] evidence upload failed (${res.status}): ${await res.text()}`);
        }
      } catch (err: any) {
        console.warn('[Supabase] evidence upload error:', err.message);
      }
    }
    await sbFetch('evidence_media', { method: 'POST', body: saved, prefer: 'return=minimal' });
  }
  memStore.evidenceMedia.push(row);
  return saved;
}

/** Returns evidence with short-lived signed links for files kept in Storage. */
export async function listEvidenceMediaByBooking(bookingId: string): Promise<EvidenceMediaRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<EvidenceMediaRow[]>('evidence_media', {
      query: `booking_id=eq.${encodeURIComponent(bookingId)}&select=*`,
    });
    if (rows !== null) {
      const { url, key } = getSupabaseConfig();
      return Promise.all(
        rows.map(async (r) => {
          if (!r.data_url.startsWith(STORAGE_PREFIX)) return r;
          const path = r.data_url.slice(STORAGE_PREFIX.length);
          try {
            const res = await fetch(`${url}/storage/v1/object/sign/${EVIDENCE_BUCKET}/${path}`, {
              method: 'POST',
              headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
              body: JSON.stringify({ expiresIn: 3600 }),
            });
            const json: any = res.ok ? await res.json() : null;
            const signed = json?.signedURL || json?.signedUrl;
            return { ...r, data_url: signed ? `${url}/storage/v1${signed}` : '' };
          } catch {
            return { ...r, data_url: '' };
          }
        })
      );
    }
  }
  if (!memStore.evidenceMedia) memStore.evidenceMedia = [];
  return memStore.evidenceMedia.filter((m) => m.booking_id === bookingId);
}

export async function insertRefund(row: RefundRow): Promise<RefundRow> {
  if (!memStore.refunds) memStore.refunds = [];
  memStore.refunds.unshift(row);
  if (isSupabaseConfigured()) {
    await sbFetch('refunds', {
      method: 'POST',
      body: row,
      prefer: 'return=minimal',
    });
  }
  return row;
}

export async function listDisputesByProvider(providerId: string): Promise<DisputeRow[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<DisputeRow[]>('disputes', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&select=*`,
    });
    if (rows !== null) return rows;
  }
  return memStore.disputes.filter((d) => d.provider_id === providerId);
}

export async function blacklistProvider(entry: BlacklistEntry): Promise<BlacklistEntry> {
  if (!memStore.blacklist) memStore.blacklist = [];
  const exists = memStore.blacklist.find((b) => b.provider_id === entry.provider_id);
  if (!exists) {
    memStore.blacklist.push(entry);
  }
  if (isSupabaseConfigured()) {
    await sbFetch('provider_blacklist', {
      method: 'POST',
      body: entry,
      prefer: 'resolution=ignore-duplicates,return=minimal',
    });
  }
  return exists || entry;
}

export async function isProviderBlacklisted(providerId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BlacklistEntry[]>('provider_blacklist', {
      query: `provider_id=eq.${encodeURIComponent(providerId)}&select=provider_id&limit=1`,
    });
    if (rows !== null) return rows.length > 0;
  }
  if (!memStore.blacklist) memStore.blacklist = [];
  return memStore.blacklist.some((b) => b.provider_id === providerId);
}

export async function listBlacklistedProviders(): Promise<BlacklistEntry[]> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BlacklistEntry[]>('provider_blacklist', { query: 'select=*' });
    if (rows !== null) return rows;
  }
  if (!memStore.blacklist) memStore.blacklist = [];
  return memStore.blacklist;
}
