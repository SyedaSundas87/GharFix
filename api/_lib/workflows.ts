import { GoogleGenAI } from '@google/genai';
import {
  ProviderRecord,
  getBaseRateForService,
  buildRegionalFallbackProviders,
  getCapabilitiesForProvider,
  getComplexityRequirements,
  getCustomerCoords,
  roadDistanceKm,
  travelMinutes,
} from './catalog.js';
import {
  listProviders,
  getProviderById,
  updateProviderStats,
  listBookingsByProviderAndDate,
  listBookingsByProvider,
  listAllBookings,
  getBookingById,
  releaseExpiredPaymentHolds,
  listBookingsByUserEmail,
  insertBooking,
  SlotTakenError,
  updateBooking,
  insertDispute,
  insertFeedback,
  listFeedbackByProvider,
  insertWaitlist,
  promoteNextWaitlistEntry,
  insertEvidenceMedia,
  listEvidenceMediaByBooking,
  insertRefund,
  listDisputesByProvider,
  blacklistProvider,
  isProviderBlacklisted,
} from './supabase.js';
import { allowGeminiGlobally } from './security.js';
import { serviceAliases, cityAliases, areaAliases, getCityForArea } from '../../src/lib/intent.js';

export interface AntigravityTrace {
  step: number;
  phase: string;
  agent: string;
  decision: string;
  rationale: string;
  inputs?: Record<string, any>;
  timestamp: string;
}

function createTraceStep(
  step: number,
  phase: string,
  decision: string,
  rationale: string,
  inputs?: Record<string, any>
): AntigravityTrace {
  return {
    step,
    phase,
    agent: 'Google Antigravity Orchestrator',
    decision,
    rationale,
    inputs,
    timestamp: new Date().toISOString(),
  };
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function formatSlotLabel(time: string): string {
  if (!time) return '';
  if (time.includes('AM') || time.includes('PM')) return time;
  const [h, m] = time.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

function getTodayDateString(): string {
  // Use Pakistan Standard Time (UTC+5)
  const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
  return now.toISOString().split('T')[0];
}

function getCurrentPktTimeLabel(): string {
  const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const hh = now.getUTCHours();
  const mm = now.getUTCMinutes();
  const period = hh >= 12 ? 'PM' : 'AM';
  const hour = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;
  return `${hour}:${String(mm).padStart(2, '0')} ${period}`;
}

function isPeakHourPkt(): boolean {
  const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const h = now.getUTCHours();
  return (h >= 9 && h < 11) || (h >= 17 && h < 19);
}

function normalizeStr(s: string): string {
  return (s || '').toLowerCase().replace(/[_-]+/g, ' ').trim();
}

function generateId(prefix: string): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 6; i++) {
    rand += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${rand}`;
}

export function detectComplexity(rawMessage: string): 'basic' | 'intermediate' | 'complex' {
  const msg = (rawMessage || '').toLowerCase();
  const complexEn =
    /\b(urgent|emergency|full|complete|rewire|rewiring|compressor|gas refill|gas leak|leakage|burst|short circuit|sparking|smoke|fire|install|installation|replace|replacement)\b/;
  const complexRomanUrdu =
    /\b(bilkul (band|kaam nahi|nahi chal)|poori? (wiring|fitting)|pura (ghar|system)|jal gaya|jal gayi|dhuan|aag|naya lagwana|nayi lagwani|lagwana hai|gas (khatam|bharwani|bharni)|pipe phat|phat gaya|pani bhar gaya)/;
  const complexUrdu = /بالکل بند|بالکل کام نہیں|جل گیا|دھواں|آگ|نیا لگوانا|گیس ختم|پائپ پھٹ/;
  if (complexEn.test(msg) || complexRomanUrdu.test(msg) || complexUrdu.test(rawMessage || '')) {
    return 'complex';
  }
  const intermediateEn = /\b(repair|fix|service|broken|not working|not cooling|issue|problem|leaking|leak|noise|tripping)\b/;
  const intermediateRomanUrdu =
    /\b(kharaab|kharab|kaam nahi kar (raha|rahi)|nahi chal (raha|rahi)|chal nahi (raha|rahi)|thanda nahi|garam nahi|toot gaya|toot gayi|tapak|awaz|masla|theek karwana|theek karna)/;
  const intermediateUrdu = /خراب|کام نہیں کر|نہیں چل|ٹھنڈا نہیں|ٹوٹ گیا|ٹپک|مسئلہ/;
  if (intermediateEn.test(msg) || intermediateRomanUrdu.test(msg) || intermediateUrdu.test(rawMessage || '')) {
    return 'intermediate';
  }
  return 'basic';
}

async function maybeGetGeminiInsight(
  rawMessage: string,
  serviceType: string,
  location: string
): Promise<{ complexity?: 'basic' | 'intermediate' | 'complex'; summary?: string } | null> {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  if (!allowGeminiGlobally()) return null; // daily cap reached: fall back to rule-based parsing

  try {
    const ai = new GoogleGenAI({ apiKey });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);

    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze this Pakistani home-service request: "${rawMessage}" for service "${serviceType}" in "${location}". Return compact JSON only: {"complexity":"basic|intermediate|complex","summary":"max 12 words match reason"}`,
        config: { responseMimeType: 'application/json' },
      }),
      new Promise<null>((resolve) => {
        controller.signal.addEventListener('abort', () => resolve(null));
      }),
    ]);

    clearTimeout(timer);
    if (!response || !('text' in response) || !response.text) return null;
    const parsed = JSON.parse(response.text);
    return parsed;
  } catch {
    return null;
  }
}

// ─── Provider Scoring & Pricing ───────────────────────────────────────────────

function computeDistanceKm(provider: ProviderRecord, customer: [number, number] | null, area: string): number {
  if (customer && Number.isFinite(provider.lat) && Number.isFinite(provider.lng)) {
    return roadDistanceKm(customer, [provider.lat, provider.lng]);
  }
  // No coordinates for the customer's place: same area ~2 km, same city ~6 km.
  const areaNorm = normalizeStr(area);
  const provAreaNorm = normalizeStr(provider.area);
  return areaNorm && provAreaNorm && (provAreaNorm.includes(areaNorm) || areaNorm.includes(provAreaNorm)) ? 2 : 6;
}

/** Converts "6:00 PM" or "18:00" to "18:00". */
function toSlot24(slot: string): string {
  const m = String(slot || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!m) return slot;
  let h = parseInt(m[1], 10);
  const period = (m[3] || '').toUpperCase();
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

function pktNowMinutes(): number {
  const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
  return now.getUTCHours() * 60 + now.getUTCMinutes();
}

/** A valid YYYY-MM-DD date that is today or later (Pakistan time), else today. */
function resolveTargetDate(requested: any): string {
  const today = getTodayDateString();
  if (typeof requested === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(requested) && requested >= today) return requested;
  return today;
}

/** Max km we'll send a provider from outside the customer's city. */
const NEARBY_RADIUS_KM = 60;

/**
 * Open slots for a provider on a date: not booked, outside the travel buffer of
 * other bookings, and (for today) at least an hour from now.
 */
async function openSlotsOn(p: ProviderRecord, date: string, travelBufferMins: number): Promise<{ slots: string[]; active: number }> {
  const bookings = await listBookingsByProviderAndDate(p.id, date);
  const active = bookings.filter((b) => b.status === 'confirmed' || b.status === 'rescheduled' || b.status === 'payment_pending');
  const booked = new Set(active.map((b) => b.slot));
  const bookedMins = active.map((b) => slotToMinutes(b.slot));
  const earliest = date === getTodayDateString() ? pktNowMinutes() + 60 : -1;
  const slots = (p.availability_slots || []).filter((sl) => {
    if (booked.has(sl)) return false;
    const m = slotToMinutes(sl);
    if (m < earliest) return false;
    return bookedMins.every((bm) => Math.abs(m - bm) >= travelBufferMins + 45);
  });
  if (active.length >= (p.max_daily_capacity || 6)) return { slots: [], active: active.length };
  return { slots, active: active.length };
}

function slotToMinutes(slot: string): number {
  const [h, m] = (slot || '12:00').split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 720;
  return h * 60 + m;
}

function computeTravelBufferMins(distanceKm: number): number {
  return Math.max(15, Math.min(60, Math.round(distanceKm * 4 + 10)));
}

async function scoreAndRankProvidersForService(
  serviceType: string,
  city: string,
  area: string,
  complexity: 'basic' | 'intermediate' | 'complex',
  aiSummary?: string,
  intentPrefs?: {
    priceSensitivity?: 'high' | 'medium' | 'low';
    budgetLimitPkr?: number | null;
    preferredSlot?: string | null;
    preferredProviderId?: string | null;
    userEmail?: string | null;
    urgency?: 'high' | 'normal';
  },
  targetDateInput?: string | null
) {
  const allProviders = await listProviders();
  const svcNorm = normalizeStr(serviceType);
  const cityNorm = normalizeStr(city);
  const areaNorm = normalizeStr(area);
  const customerCoords = getCustomerCoords(city, area);

  const sameService = allProviders.filter((p) => normalizeStr(p.service_type) === svcNorm);
  const blockedIds = new Set(
    (await Promise.all(sameService.map(async (p) => ((await isProviderBlacklisted(p.id)) ? p.id : null)))).filter(
      Boolean
    ) as string[]
  );
  const forService = sameService.filter((p) => !blockedIds.has(p.id));

  // 1. Real providers in the customer's city.
  let matched = forService.filter((p) => !cityNorm || normalizeStr(p.city) === cityNorm);

  // 2. None there: real providers from nearby cities within NEARBY_RADIUS_KM.
  if (matched.length === 0 && customerCoords) {
    matched = forService
      .filter((p) => roadDistanceKm(customerCoords, [p.lat, p.lng]) <= NEARBY_RADIUS_KM)
      .sort((a, b) => roadDistanceKm(customerCoords, [a.lat, a.lng]) - roadDistanceKm(customerCoords, [b.lat, b.lng]))
      .slice(0, 4);
  }

  // No invented providers: an empty list means "no provider available".
  if (matched.length === 0) return [];

  const today = resolveTargetDate(targetDateInput);
  const surgeActive = isPeakHourPkt();
  const complexityMult = complexity === 'complex' ? 1.35 : complexity === 'intermediate' ? 1.15 : 1.0;
  const complexityReq = getComplexityRequirements(serviceType, complexity);
  const highPriceSensitivity = intentPrefs?.priceSensitivity === 'high' || !!intentPrefs?.budgetLimitPkr;

  // Dynamic demand level from today's active bookings for this service
  const allBookings = await listAllBookings();
  const activeTodayCount = allBookings.filter(
    (b) =>
      b.booking_date === today &&
      (b.status === 'confirmed' || b.status === 'rescheduled') &&
      normalizeStr(b.service_type) === svcNorm
  ).length;
  const demandLevel: 'high' | 'moderate' | 'low' =
    activeTodayCount >= 6 ? 'high' : activeTodayCount >= 2 ? 'moderate' : 'low';
  const demandMult = demandLevel === 'high' ? 0.15 : demandLevel === 'moderate' ? 0.07 : 0;

  // Loyalty discount from repeat bookings
  const userPastBookings = intentPrefs?.userEmail
    ? await listBookingsByUserEmail(intentPrefs.userEmail)
    : [];
  const pastCount = userPastBookings.filter((b) => b.status !== 'cancelled').length;
  const loyaltyTier = pastCount >= 3 ? 'VIP' : pastCount >= 1 ? 'Repeat' : 'New';
  const loyaltyRate = pastCount >= 3 ? 0.1 : pastCount >= 1 ? 0.05 : 0;

  const avgBaseRate =
    matched.reduce((s, p) => s + (p.base_rate_pkr || getBaseRateForService(serviceType)), 0) /
    Math.max(1, matched.length);

  const scored = await Promise.all(
    matched.map(async (p, idx) => {
      const distanceKm = computeDistanceKm(p, customerCoords, area);
      const travelBufferMins = computeTravelBufferMins(distanceKm);

      // First date (from the requested one, up to 6 days later) with an open slot.
      let slotDate = today;
      let { slots: openSlots, active: activeCount } = await openSlotsOn(p, today, travelBufferMins);
      const activeOnRequestedDate = activeCount;
      for (let i = 1; openSlots.length === 0 && i <= 6; i++) {
        slotDate = addDays(today, i);
        ({ slots: openSlots } = await openSlotsOn(p, slotDate, travelBufferMins));
      }
      const activeBookingsToday = { length: activeOnRequestedDate };

      const fallbackCap = getCapabilitiesForProvider(
        serviceType,
        idx === 0 ? 'senior' : idx === 1 ? 'mid' : 'standard'
      );
      const tools = p.tools && p.tools.length > 0 ? p.tools : fallbackCap.tools;
      const certifications = p.certifications ?? fallbackCap.certifications;
      const experienceYears = p.experience_years ?? fallbackCap.experience_years;
      const lastReviewDaysAgo = p.last_review_days_ago ?? fallbackCap.last_review_days_ago ?? 10;

      const matchedTools = complexityReq.requiredTools.filter((req) =>
        tools.some((t) => t.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(t.toLowerCase()))
      );
      const matchedCerts = complexityReq.preferredCertifications.filter((req) =>
        certifications.some((c) => c.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(c.toLowerCase()))
      );
      const toolRatio =
        complexityReq.requiredTools.length > 0
          ? matchedTools.length / complexityReq.requiredTools.length
          : 1;
      const certRatio =
        complexityReq.preferredCertifications.length > 0
          ? matchedCerts.length / complexityReq.preferredCertifications.length
          : 1;
      const expRatio = Math.min(1, experienceYears / Math.max(1, complexityReq.minExperienceYears));
      const capabilityScore = Math.round((toolRatio * 0.45 + certRatio * 0.35 + expRatio * 0.2) * 100);
      const capabilityFit =
        capabilityScore >= 85 ? 'Exact Match' : capabilityScore >= 55 ? 'Partial Match' : 'Basic Fit';

      const areaMatchBonus =
        areaNorm && normalizeStr(p.area).includes(areaNorm) ? 1.0 : 0.7;

      // New Challenge 2 factors: review recency, user preference, capacity penalty, risk score
      const reviewRecencyScore = Math.max(30, Math.round(100 - lastReviewDaysAgo * 1.5));

      let userPrefScore = 70;
      if (intentPrefs?.preferredSlot && openSlots.includes(intentPrefs.preferredSlot)) userPrefScore += 15;
      if (highPriceSensitivity && (p.base_rate_pkr || avgBaseRate) <= avgBaseRate) userPrefScore += 15;
      if (intentPrefs?.preferredProviderId && intentPrefs.preferredProviderId === p.id) userPrefScore += 20;
      userPrefScore = Math.min(100, userPrefScore);

      const maxCap = p.max_daily_capacity || 6;
      const utilizationPct = Math.min(100, Math.round((activeBookingsToday.length / maxCap) * 100));
      const capacityPenalty = utilizationPct >= 100 ? 25 : utilizationPct >= 80 ? 12 : 0;

      const riskScore = Math.min(
        100,
        Math.round(
          (p.cancellation_rate || 2) * 5 +
            (1 - (p.reliability_score || 0.92)) * 80 +
            (lastReviewDaysAgo > 25 ? 8 : 0)
        )
      );
      const riskSafetyScore = Math.max(0, 100 - riskScore);

      const distWeight = highPriceSensitivity ? 0.13 : 0.15;
      const priceWeight = highPriceSensitivity ? 0.16 : 0.08;
      const capWeight = complexity === 'complex' ? 0.16 : complexity === 'intermediate' ? 0.12 : 0.08;

      const distScore = Math.max(0, 100 - distanceKm * 8) * distWeight;
      const availScore = Math.min(100, openSlots.length * 22) * 0.14;
      const ratingScore = ((p.rating || 4.5) / 5) * 100 * 0.12;
      const reliabilityScore = (p.reliability_score || 0.92) * 100 * 0.12;
      const serviceMatchScore = 95 * areaMatchBonus * 0.08;
      const capabilityWeighted = capabilityScore * capWeight;
      const priceScore = Math.max(40, 100 - ((p.base_rate_pkr - 800) / 30)) * priceWeight;
      const cancelScore = Math.max(0, 100 - (p.cancellation_rate || 2) * 5) * 0.04;
      const recencyWeighted = reviewRecencyScore * 0.06;
      const userPrefWeighted = userPrefScore * 0.07;
      const riskWeighted = riskSafetyScore * 0.05;

      const rawScore =
        distScore +
        availScore +
        ratingScore +
        reliabilityScore +
        serviceMatchScore +
        capabilityWeighted +
        priceScore +
        cancelScore +
        recencyWeighted +
        userPrefWeighted +
        riskWeighted -
        capacityPenalty;

      const computedScore = Math.min(100, Math.max(0, Math.round(rawScore)));

      const etaMins = travelMinutes(distanceKm);

      const baseRate = p.base_rate_pkr || getBaseRateForService(serviceType);
      const complexityCharge = Math.round(baseRate * (complexityMult - 1));
      const surgeCharge = surgeActive ? Math.round(baseRate * 0.2) : 0;
      const demandCharge = Math.round(baseRate * demandMult);
      const distanceCost = Math.round(distanceKm * 50);
      // Urgent / same-day jobs: +25% for the provider dropping other work.
      const urgencyCharge = intentPrefs?.urgency === 'high' ? Math.round(baseRate * 0.25) : 0;
      const subtotalBeforeDiscount = baseRate + complexityCharge + surgeCharge + demandCharge + distanceCost + urgencyCharge;
      const loyaltyDiscount = Math.round(subtotalBeforeDiscount * loyaltyRate);
      const totalPkr = Math.max(500, subtotalBeforeDiscount - loyaltyDiscount);

      const budgetNote =
        intentPrefs?.budgetLimitPkr && totalPkr > intentPrefs.budgetLimitPkr
          ? `Exceeds PKR ${intentPrefs.budgetLimitPkr.toLocaleString()} budget by PKR ${(totalPkr - intentPrefs.budgetLimitPkr).toLocaleString()}`
          : highPriceSensitivity
          ? 'Budget-sensitive quote breakdown applied'
          : undefined;

      const certSummary = matchedCerts.length > 0 ? ` · ${matchedCerts[0]}` : '';
      const toolSummary = matchedTools.length > 0 ? ` · Tools: ${matchedTools.slice(0, 2).join(', ')}` : '';

      const reasoning =
        aiSummary && idx === 0
          ? `${aiSummary} (${p.rating}★, ${distanceKm} km away in ${p.area}${certSummary}${toolSummary}, Risk: ${riskScore}/100)`
          : `${complexity.toUpperCase()} job (${capabilityFit}): ${p.rating}★ (${p.review_count} reviews, last ${lastReviewDaysAgo}d ago), ${experienceYears} yrs exp${certSummary}${toolSummary}, Risk ${riskScore}/100, ${distanceKm} km away.`;

      return {
        id: p.id,
        place_id: p.id,
        name: p.name,
        rating: Number(p.rating),
        review_count: p.review_count,
        last_review_days_ago: lastReviewDaysAgo,
        distance_km: distanceKm,
        travel_buffer_mins: travelBufferMins,
        capacity_utilization_pct: utilizationPct,
        risk_score: riskScore,
        base_rate_pkr: totalPkr,
        computed_score: computedScore,
        score_breakdown: {
          distance: Math.round(distScore / distWeight),
          availability: Math.round(availScore / 0.14),
          rating: Math.round(ratingScore / 0.12),
          reliability: Math.round(reliabilityScore / 0.12),
          capability: capabilityScore,
          review_recency: reviewRecencyScore,
          user_preference: userPrefScore,
          risk_safety: riskSafetyScore,
        },
        reasoning,
        estimated_arrival: `${etaMins} mins`,
        verified: p.verified,
        address: p.address,
        coordinates: { lat: p.lat, lng: p.lng },
        tools,
        certifications,
        experience_years: experienceYears,
        complexity_match: {
          job_complexity: complexity,
          fit: capabilityFit,
          matched_tools: matchedTools,
          matched_certifications: matchedCerts,
          min_experience_years: complexityReq.minExperienceYears,
        },
        badges: [
          ...(p.verified ? ['Verified'] : []),
          ...(p.rating >= 4.8 ? ['Highly Rated'] : []),
          ...(distanceKm <= 4 ? ['Nearby'] : []),
          ...(capabilityScore >= 85 ? [`${complexity} Ready`] : []),
        ],
        availability_slots: openSlots,
        slot_date: slotDate,
        city: p.city,
        outside_city: !!cityNorm && normalizeStr(p.city) !== cityNorm,
        _pricing: {
          total_pkr: totalPkr,
          currency: 'PKR',
          breakdown: {
            base_rate: baseRate,
            complexity_charge: complexityCharge,
            surge_charge: surgeCharge,
            demand_charge: demandCharge,
            distance_cost: distanceCost,
            urgency_charge: urgencyCharge,
            loyalty_discount: loyaltyDiscount,
          },
          fairness: (() => {
            // Compare like with like: this provider's base rate vs the local average base rate.
            const marketAvg = Math.round(avgBaseRate);
            const diffPct = Math.round(((baseRate - marketAvg) / Math.max(1, marketAvg)) * 100);
            const providerEarns = Math.round(totalPkr * 0.9);
            const extras = [
              complexityCharge ? 'job complexity' : '',
              urgencyCharge ? 'urgency' : '',
              surgeCharge ? 'peak hours' : '',
              distanceCost ? `${distanceKm} km travel` : '',
            ].filter(Boolean).join(', ');
            const vsAvg = diffPct === 0 ? 'at' : diffPct < 0 ? `${Math.abs(diffPct)}% below` : `${diffPct}% above`;
            return {
              market_average_pkr: marketAvg,
              customer: `Fair for you: base rate is ${vsAvg} the local average${extras ? `; extra charges are only for ${extras}` : ''}`,
              provider: `Fair for the provider: they keep PKR ${providerEarns.toLocaleString()} (90%), including PKR ${distanceCost} travel${urgencyCharge ? ` and PKR ${urgencyCharge} urgency` : ''}`,
            };
          })(),
          labels: {
            surge_active: surgeActive,
            demand_level: demandLevel,
            loyalty_tier: loyaltyTier,
            budget_sensitive: highPriceSensitivity,
            complexity,
            urgent: urgencyCharge > 0,
          },
          budget_note: budgetNote,
        },
      };
    })
  );

  scored.sort((a, b) => b.computed_score - a.computed_score);

  // Attach budget-sensitive alternative quote if requested
  if (highPriceSensitivity && scored.length > 0) {
    const cheapest = [...scored].sort((a, b) => a.base_rate_pkr - b.base_rate_pkr)[0];
    const topPrice = scored[0].base_rate_pkr;
    const altTotal = Math.min(cheapest.base_rate_pkr, Math.round(topPrice * 0.82));
    scored[0]._pricing = {
      ...scored[0]._pricing,
      budget_alternative: {
        provider_id: cheapest.id,
        provider_name: cheapest.name,
        slot: cheapest.availability_slots[0] || '16:00',
        total_pkr: altTotal,
        savings_pkr: Math.max(0, topPrice - altTotal),
        note:
          cheapest.id !== scored[0].id
            ? `Budget-friendly option with ${cheapest.name} (saves PKR ${Math.max(0, topPrice - altTotal).toLocaleString()})`
            : `Off-peak basic inspection option (saves PKR ${Math.max(0, topPrice - altTotal).toLocaleString()})`,
      },
    } as any;
  }

  return scored;
}

// ─── WF1 / WF3: Intent & Provider Match Handler ───────────────────────────────

function noProviderResponse(serviceType: string, locationLabel: string, extractedContext: any) {
  return {
    status: 'no_provider',
    service_type: serviceType,
    location: locationLabel,
    extracted_context: extractedContext,
    message: `Sorry, we don't have a verified ${serviceType} in or near ${locationLabel} yet.`,
    alternatives: [
      'Try a nearby bigger city',
      'Try a different service',
      'Check again later: new providers join every week',
    ],
  };
}

export async function handleIntent(body: any) {
  const rawMessage = body.raw_message || '';
  const serviceTypes: string[] =
    Array.isArray(body.service_types) && body.service_types.length > 0
      ? body.service_types
      : body.service_type
      ? [body.service_type]
      : [];

  const city = (body.city || 'Lahore').replace(/_/g, ' ').trim();
  const area = (body.area || city).replace(/_/g, ' ').trim();
  const locationLabel =
    area && area.toLowerCase() !== city.toLowerCase() && !area.toLowerCase().includes(city.toLowerCase())
      ? `${area}, ${city}`
      : area || city;

  if (serviceTypes.length === 0) {
    return {
      status: 'clarification_needed',
      clarification_question: 'Which service do you need? (e.g., Electrician, Plumber, AC Repair)',
    };
  }

  const aiInsight = await maybeGetGeminiInsight(rawMessage, serviceTypes.join(', '), locationLabel);
  const complexity = aiInsight?.complexity || detectComplexity(rawMessage);
  const intentPrefs = {
    priceSensitivity: body.price_sensitivity as 'high' | 'medium' | 'low' | undefined,
    budgetLimitPkr: body.budget_limit_pkr ? Number(body.budget_limit_pkr) : null,
    preferredSlot: body.preferred_slot || null,
    preferredProviderId: body.preferred_provider_id || null,
    userEmail: body.user_email || null,
    urgency: (body.urgency === 'high' ? 'high' : 'normal') as 'high' | 'normal',
  };
  const extractedContext = {
    complexity,
    confidence: body.confidence ?? null,
    price_sensitivity: intentPrefs.priceSensitivity || 'low',
    budget_limit_pkr: intentPrefs.budgetLimitPkr,
    preferred_date: body.preferred_date || null,
    preferred_time_window: body.preferred_time_window || null,
    preferred_slot: intentPrefs.preferredSlot,
    urgency: body.urgency || 'normal',
  };

  // Multi-service WF3-Pricing shape
  if (serviceTypes.length > 1) {
    const servicesOut: any[] = [];
    let subtotal = 0;

    for (const svc of serviceTypes) {
      const ranked = await scoreAndRankProvidersForService(svc, city, area, complexity, aiInsight?.summary, intentPrefs, body.preferred_date);
      if (ranked.length === 0) return noProviderResponse(svc, locationLabel, extractedContext);
      const top = ranked[0];
      subtotal += top._pricing.total_pkr;
      servicesOut.push({
        service: svc,
        provider: top,
        alternatives: ranked.slice(1),
        pricing: top._pricing,
      });
    }

    const discount = Math.round(subtotal * 0.1);
    const grandTotal = subtotal - discount;

    return {
      status: 'success',
      workflow: 'WF3-Pricing',
      booking_date: resolveTargetDate(body.preferred_date),
      extracted_context: extractedContext,
      services: servicesOut,
      summary: {
        location: locationLabel,
        total_services: servicesOut.length,
        subtotal_pkr: subtotal,
        discount_pkr: discount,
        grand_total_pkr: grandTotal,
      },
    };
  }

  // Single-service response
  const primarySvc = serviceTypes[0];
  const ranked = await scoreAndRankProvidersForService(primarySvc, city, area, complexity, aiInsight?.summary, intentPrefs, body.preferred_date);
  if (ranked.length === 0) return noProviderResponse(primarySvc, locationLabel, extractedContext);
  const topMatch = ranked[0];

  const antigravityTraces: AntigravityTrace[] = [
    createTraceStep(
      1,
      'Intent & Complexity Classification',
      `Classified "${primarySvc}" in ${locationLabel} as ${complexity.toUpperCase()}`,
      `Parsed multilingual request (confidence: ${extractedContext.confidence ?? 'N/A'}, urgency: ${extractedContext.urgency}, price sensitivity: ${extractedContext.price_sensitivity}).`,
      { complexity, urgency: extractedContext.urgency, price_sensitivity: extractedContext.price_sensitivity }
    ),
    createTraceStep(
      2,
      'Provider Selection & Multi-Factor Ranking',
      `Selected ${topMatch.name} (Score ${topMatch.computed_score}/100) over ${ranked.length - 1} candidate(s)`,
      `Evaluated distance (${topMatch.distance_km} km), capability fit (${topMatch.complexity_match?.fit}), review recency (${topMatch.last_review_days_ago}d), capacity (${topMatch.capacity_utilization_pct}%), and risk (${topMatch.risk_score}/100).`,
      { top_provider_id: topMatch.id, score: topMatch.computed_score, risk_score: topMatch.risk_score }
    ),
    createTraceStep(
      3,
      'Dynamic Price Estimation',
      `Quoted PKR ${topMatch._pricing.total_pkr.toLocaleString()}`,
      `Base PKR ${topMatch._pricing.breakdown.base_rate} + Complexity PKR ${topMatch._pricing.breakdown.complexity_charge} + Demand PKR ${topMatch._pricing.breakdown.demand_charge} + Surge PKR ${topMatch._pricing.breakdown.surge_charge} + Distance PKR ${topMatch._pricing.breakdown.distance_cost} + Urgency PKR ${topMatch._pricing.breakdown.urgency_charge} - Loyalty PKR ${topMatch._pricing.breakdown.loyalty_discount}.`,
      topMatch._pricing.breakdown
    ),
  ];

  return {
    status: 'success',
    stage: 'booking_ready',
    booking_date: resolveTargetDate(body.preferred_date),
    location: locationLabel,
    service_type: primarySvc,
    extracted_context: extractedContext,
    total_evaluated: ranked.length,
    pricing: topMatch._pricing,
    top_match: topMatch,
    alternatives: ranked.slice(1),
    antigravity_traces: antigravityTraces,
  };
}

// ─── WF2: Booking Confirmation Handler ────────────────────────────────────────

const PAYMENT_HOLD_MINS = 15;

function paymentFailedResponse(bookingId: string, heldSinceIso?: string) {
  const since = heldSinceIso ? new Date(heldSinceIso).getTime() : Date.now();
  const expires = new Date(since + PAYMENT_HOLD_MINS * 60 * 1000);
  return {
    status: 'payment_failed',
    booking_id: bookingId,
    hold_expires_at: expires.toISOString(),
    hold_minutes: PAYMENT_HOLD_MINS,
    message: `Your payment didn't go through. We're holding this slot for ${PAYMENT_HOLD_MINS} minutes: retry the payment, pay cash on service instead, or release the slot.`,
  };
}

interface ConfirmationCtx {
  bookingId: string;
  serviceType: string;
  providerId: string;
  providerName: string;
  bookingDate: string;
  slot: string;
  slotLabel: string;
  location: string;
  pricePkr: number;
  userName: string;
  travelBufferMins: number;
  activeCount: number;
  paymentMethod: 'cash' | 'wallet';
}

function buildBookingConfirmation(ctx: ConfirmationCtx) {
  const {
    bookingId, serviceType, providerId, providerName, bookingDate, slot, slotLabel,
    location, pricePkr, userName, travelBufferMins, activeCount, paymentMethod,
  } = ctx;
  const paymentLabel = paymentMethod === 'wallet' ? 'Paid by Wallet (JazzCash/Easypaisa demo)' : 'Cash on Service';
  const whatsappSummary = [
    `*GharFix Booking Confirmed!*`,
    `Booking ID: ${bookingId}`,
    `Service: ${serviceType}`,
    `Provider: ${providerName}`,
    `Date & Time: ${bookingDate} at ${slotLabel}`,
    `Location: ${location}`,
    `Estimated Cost: PKR ${pricePkr.toLocaleString()} (${paymentLabel})`,
  ].join('\n');

  const startIso = `${bookingDate}T${slot.length === 5 ? slot : '14:00'}:00+05:00`;
  const endHour = Math.min(23, Math.floor((slotToMinutes(slot) + 60) / 60));
  const endMin = (slotToMinutes(slot) + 60) % 60;
  const endIso = `${bookingDate}T${String(endHour).padStart(2, '0')}:${String(endMin).padStart(2, '0')}:00+05:00`;

  const simulatedCalendarEvent = {
    uid: `${bookingId}@gharfix.pk`,
    title: `GharFix: ${serviceType} with ${providerName}`,
    start_iso: startIso,
    end_iso: endIso,
    location,
    description: `Booking ID: ${bookingId} | Estimated: PKR ${pricePkr.toLocaleString()}`,
    status: 'CONFIRMED',
  };

  const scheduledReminders = [
    {
      channel: 'WhatsApp',
      trigger: '24 hours before',
      message: `Reminder: ${providerName} (${serviceType}) is scheduled tomorrow at ${slotLabel}.`,
      status: 'scheduled',
    },
    {
      channel: 'SMS',
      trigger: '2 hours before',
      message: `GharFix: Your ${serviceType} appointment (${bookingId}) starts in 2 hours at ${slotLabel}.`,
      status: 'scheduled',
    },
    {
      channel: 'Push / WhatsApp',
      trigger: '30 mins before (En-Route)',
      message: `${providerName} is preparing to depart for ${location} (${travelBufferMins} min travel buffer).`,
      status: 'scheduled',
    },
  ];

  const antigravityTraces: AntigravityTrace[] = [
    createTraceStep(
      1,
      'Scheduling & Travel-Buffer Verification',
      `Verified slot ${slotLabel} on ${bookingDate} with ${travelBufferMins}-min travel buffer`,
      `Checked ${activeCount} active booking(s) for ${providerName}; no overlap or travel-buffer collision detected.`,
      { provider_id: providerId, slot, booking_date: bookingDate, travel_buffer_mins: travelBufferMins }
    ),
    createTraceStep(
      2,
      'Booking Confirmation & Dispatch',
      `Confirmed ${bookingId} and generated calendar & reminder schedule`,
      `Persisted booking, prepared WhatsApp summary, calendar event (${simulatedCalendarEvent.uid}), and ${scheduledReminders.length} automated reminders.`,
      { booking_id: bookingId, price_pkr: pricePkr }
    ),
  ];

  return {
    booking_id: bookingId,
    status: 'confirmed',
    service: serviceType,
    provider: { id: providerId, name: providerName },
    appointment: {
      date: bookingDate,
      time: slot,
      time_label: slotLabel,
      location,
      travel_buffer_mins: travelBufferMins,
    },
    payment: {
      estimated_pkr: pricePkr,
      method: paymentLabel,
      note: 'Final amount is confirmed after on-site inspection and completion.',
    },
    customer: userName,
    confirmation_lines: [
      `Booking ${bookingId} confirmed with ${providerName}`,
      `${serviceType} scheduled for ${bookingDate} at ${slotLabel}`,
    ],
    next_steps: [
      `${providerName} has been assigned and notified of your location (${location}).`,
      `Use Track Live Service to follow arrival, inspection checklist, and rating.`,
      paymentMethod === 'wallet'
        ? `PKR ${pricePkr.toLocaleString()} paid by wallet. Any change after inspection is settled on site.`
        : `Pay PKR ${pricePkr.toLocaleString()} in cash upon satisfactory completion.`,
    ],
    simulated_whatsapp: whatsappSummary,
    simulated_calendar_event: simulatedCalendarEvent,
    scheduled_reminders: scheduledReminders,
    antigravity_traces: antigravityTraces,
  };
}

export async function handleBooking(body: any) {
  const action = body.action || 'book';
  const providerId = body.provider_id || 'prov_default';
  const providerName = body.provider_name || 'Verified Provider';
  const serviceType = body.service_type || 'Home Service';
  const location = body.location || 'Pakistan';
  const pricePkr = Number(body.price_pkr) || 1200;
  const slot = toSlot24(body.slot || '14:00');
  const bookingDate = body.booking_date || getTodayDateString();
  const userName = body.user_name || 'Guest User';
  const userEmail = body.user_email || '';
  const travelBufferMins = Number(body.travel_buffer_mins) || 30;
  const paymentMethod: 'cash' | 'wallet' = body.payment_method === 'wallet' ? 'wallet' : 'cash';
  // Demo payment gateway: succeeds unless the app asks it to simulate a failure.
  const paymentSucceeds = () => body.simulate_payment_failure !== true;

  await releaseExpiredPaymentHolds(PAYMENT_HOLD_MINS);

  // A booking whose wallet payment failed is held for PAYMENT_HOLD_MINS:
  // the customer can retry, switch to cash, or let it go.
  if (action === 'retry_payment' || action === 'pay_cash' || action === 'release_hold') {
    const held = await getBookingById(body.booking_id);
    if (!held || held.status !== 'payment_pending') {
      return {
        status: 'validation_error',
        message: 'This payment hold has expired and the slot was released. Please book again.',
      };
    }
    if (action === 'release_hold') {
      await updateBooking(held.booking_id, { status: 'payment_expired', cancellation_reason: 'released_by_customer' });
      return { status: 'released', booking_id: held.booking_id, message: 'The slot has been released.' };
    }
    if (action === 'retry_payment' && !paymentSucceeds()) {
      return paymentFailedResponse(held.booking_id, held.created_at);
    }
    const method = action === 'pay_cash' ? 'cash' : 'wallet';
    await updateBooking(held.booking_id, { status: 'confirmed' });
    return buildBookingConfirmation({
      bookingId: held.booking_id,
      serviceType: held.service_type,
      providerId: held.provider_id,
      providerName: held.provider_name,
      bookingDate: held.booking_date,
      slot: held.slot,
      slotLabel: formatSlotLabel(held.slot),
      location: held.location,
      pricePkr: held.price_pkr,
      userName: held.user_name || userName,
      travelBufferMins,
      activeCount: 0,
      paymentMethod: method,
    });
  }

  if (action === 'join_waitlist') {
    const waitlistId = generateId('WL');
    const row = await insertWaitlist({
      waitlist_id: waitlistId,
      provider_id: providerId,
      provider_name: providerName,
      service_type: serviceType,
      location,
      booking_date: bookingDate,
      slot,
      user_name: userName,
      user_email: userEmail,
      status: 'waiting',
      created_at: new Date().toISOString(),
    });
    return {
      status: 'waitlisted',
      waitlist_id: waitlistId,
      entry: row,
      message: `Added to waitlist for ${providerName} at ${formatSlotLabel(slot)} on ${bookingDate}. You will be auto-promoted if a slot opens.`,
    };
  }

  // Only real providers, real slots, and not in the past (Pakistan time).
  const providerRecord = await getProviderById(providerId);
  if (!providerRecord) {
    return { status: 'validation_error', message: 'This provider is no longer available. Please search again.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(bookingDate) || bookingDate < getTodayDateString()) {
    return { status: 'validation_error', message: 'Please pick a date from today onwards.' };
  }
  if (Array.isArray(providerRecord.availability_slots) && !providerRecord.availability_slots.includes(slot)) {
    return { status: 'validation_error', message: `${providerName} doesn't work at ${formatSlotLabel(slot)}. Please pick one of the shown slots.` };
  }
  if (bookingDate === getTodayDateString() && slotToMinutes(slot) < pktNowMinutes() + 30) {
    return { status: 'slot_taken', waitlist_available: false, message: `${formatSlotLabel(slot)} today has already passed. Please pick a later slot.` };
  }

  // Check real-time slot conflict & travel-time buffer between consecutive slots
  const existing = await listBookingsByProviderAndDate(providerId, bookingDate);
  const activeExisting = existing.filter(
    (b) => b.status === 'confirmed' || b.status === 'rescheduled' || b.status === 'payment_pending'
  );
  const conflict = activeExisting.find((b) => b.slot === slot);

  if (conflict) {
    return {
      status: 'slot_taken',
      waitlist_available: true,
      message: `${formatSlotLabel(slot)} with ${providerName} on ${bookingDate} was just booked. Please pick another slot or join the waitlist.`,
    };
  }

  const reqMins = slotToMinutes(slot);
  const bufferConflict = activeExisting.find(
    (b) => Math.abs(slotToMinutes(b.slot) - reqMins) < travelBufferMins + 45
  );
  if (bufferConflict) {
    return {
      status: 'slot_taken',
      reason: 'travel_buffer_conflict',
      travel_buffer_mins: travelBufferMins,
      waitlist_available: true,
      message: `${formatSlotLabel(slot)} conflicts with ${providerName}'s ${travelBufferMins}-min travel buffer from their ${formatSlotLabel(bufferConflict.slot)} booking. Please pick another slot.`,
    };
  }

  const bookingId = generateId('BK');
  const slotLabel = formatSlotLabel(slot);
  const paymentFailed = paymentMethod === 'wallet' && !paymentSucceeds();

  try {
    await insertBooking({
      booking_id: bookingId,
      provider_id: providerId,
      provider_name: providerName,
      service_type: serviceType,
      location,
      booking_date: bookingDate,
      slot,
      slot_label: slotLabel,
      price_pkr: pricePkr,
      user_name: userName,
      user_email: userEmail,
      status: paymentFailed ? 'payment_pending' : 'confirmed',
      tracking_stage: 'confirmed',
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof SlotTakenError) {
      return {
        status: 'slot_taken',
        waitlist_available: true,
        message: `${formatSlotLabel(slot)} with ${providerName} on ${bookingDate} was just booked. Please pick another slot or join the waitlist.`,
      };
    }
    throw err;
  }

  if (paymentFailed) return paymentFailedResponse(bookingId, new Date().toISOString());

  return buildBookingConfirmation({
    bookingId, serviceType, providerId, providerName, bookingDate, slot, slotLabel, location,
    pricePkr, userName, travelBufferMins, activeCount: activeExisting.length, paymentMethod,
  });
}

// ─── WF4: Cancel & Auto-Reschedule Handler ────────────────────────────────────

export async function handleReschedule(body: any) {
  const action = body.action || 'reschedule';
  const bookingId = body.booking_id;
  const providerId = body.provider_id || '';
  const serviceType = body.service_type || 'Home Service';
  const location = body.location || 'Lahore';
  const bookingDate = body.booking_date || getTodayDateString();
  const pricePkr = Number(body.price_pkr) || 1200;
  const slot = toSlot24(body.slot || '14:00');
  const userEmail = body.user_email || '';

  if (bookingId) {
    await updateBooking(bookingId, {
      status: 'cancelled',
      cancellation_reason: body.cancellation_reason_by_provider || action,
    });
  }

  // The freed slot goes to the first person on that slot's waitlist, as a real booking.
  const promotedWaitlist =
    providerId && slot && action !== 'provider_cancel'
      ? await promoteNextWaitlistEntry(providerId, bookingDate, slot)
      : null;
  let promotedBooking: { booking_id: string; user_name?: string; slot: string; date: string } | null = null;
  if (promotedWaitlist) {
    const id = generateId('BK');
    try {
      await insertBooking({
        booking_id: id,
        provider_id: promotedWaitlist.provider_id,
        provider_name: promotedWaitlist.provider_name,
        service_type: promotedWaitlist.service_type,
        location: promotedWaitlist.location,
        booking_date: promotedWaitlist.booking_date,
        slot: promotedWaitlist.slot,
        slot_label: formatSlotLabel(promotedWaitlist.slot),
        price_pkr: pricePkr,
        user_name: promotedWaitlist.user_name,
        user_email: promotedWaitlist.user_email,
        status: 'confirmed',
        tracking_stage: 'confirmed',
      });
      promotedBooking = { booking_id: id, user_name: promotedWaitlist.user_name, slot: promotedWaitlist.slot, date: promotedWaitlist.booking_date };
    } catch (err) {
      if (!(err instanceof SlotTakenError)) throw err;
    }
  }

  if (action === 'provider_cancel' && providerId) {
    const prov = await getProviderById(providerId);
    if (prov) {
      await updateProviderStats(providerId, {
        cancellation_rate: Number(((prov.cancellation_rate || 2) + 5).toFixed(2)),
      });
    }
  }

  if (action === 'cancel_only') {
    return {
      status: 'cancelled',
      booking_id: bookingId,
      promoted_waitlist: promotedWaitlist,
      promoted_booking: promotedBooking,
      message: 'Your booking has been cancelled with no penalty.',
    };
  }

  // Find a replacement provider who is really free on that date.
  let alternatives: any[] = Array.isArray(body.alternatives) ? body.alternatives : [];
  if (alternatives.length === 0) {
    const cityPart = location.includes(',') ? location.split(',').pop()!.trim() : location;
    const areaPart = location.includes(',') ? location.split(',')[0].trim() : '';
    const ranked = await scoreAndRankProvidersForService(serviceType, cityPart, areaPart, 'intermediate', undefined, undefined, bookingDate);
    alternatives = ranked.filter((p) => p.id !== providerId);
  }

  let nextProvider: { id: string; name: string } | null = null;
  let newSlot = slot;
  for (const alt of alternatives) {
    const altId = alt.id || alt.place_id;
    if (!altId || altId === providerId) continue;
    const rec = await getProviderById(altId);
    if (!rec || (await isProviderBlacklisted(altId))) continue;
    const { slots } = await openSlotsOn(rec, bookingDate, computeTravelBufferMins(alt.distance_km ?? 5));
    if (slots.length === 0) continue;
    // Same time if free, otherwise the closest free time that day.
    const want = slotToMinutes(slot);
    newSlot = slots.includes(slot)
      ? slot
      : [...slots].sort((a, b) => Math.abs(slotToMinutes(a) - want) - Math.abs(slotToMinutes(b) - want))[0];
    nextProvider = { id: altId, name: rec.name };
    break;
  }

  if (!nextProvider) {
    const refundRow = await insertRefund({
      refund_id: generateId('RFD'),
      booking_id: bookingId || 'N/A',
      provider_id: providerId || 'N/A',
      user_email: userEmail,
      amount_pkr: pricePkr,
      reason: 'No alternative provider available for requested slot',
      method: 'Original Payment / Instant Wallet Credit',
      status: 'approved',
      created_at: new Date().toISOString(),
    });
    return {
      status: 'no_alternative_available',
      refund: refundRow,
      antigravity_traces: [
        createTraceStep(
          1,
          'Auto-Reschedule Fallback & Refund',
          `Approved full refund ${refundRow.refund_id} (PKR ${pricePkr})`,
          'No alternative provider had an open slot on that date; triggered automated full refund.',
          { booking_id: bookingId, refund_id: refundRow.refund_id }
        ),
      ],
      message: `No other provider is free on ${bookingDate}. A full refund/waiver has been approved.`,
    };
  }

  const newProvId = nextProvider.id;
  const newProvName = nextProvider.name;
  const newSlotLabel = formatSlotLabel(newSlot);
  const newBookingId = generateId('BK');

  try {
    await insertBooking({
      booking_id: newBookingId,
      provider_id: newProvId,
      provider_name: newProvName,
      service_type: serviceType,
      location,
      booking_date: bookingDate,
      slot: newSlot,
      slot_label: newSlotLabel,
      price_pkr: pricePkr,
      user_email: userEmail,
      status: 'confirmed',
      tracking_stage: 'confirmed',
      rescheduled_from: bookingId,
    });
  } catch (err) {
    if (err instanceof SlotTakenError) {
      return {
        status: 'slot_taken',
        waitlist_available: true,
        message: `${newProvName} was just booked for ${newSlotLabel} on ${bookingDate}. Please pick another slot or join the waitlist.`,
      };
    }
    throw err;
  }

  const compensationAmount = action === 'provider_cancel' ? 250 : 0;
  const compensationRefund =
    compensationAmount > 0
      ? await insertRefund({
          refund_id: generateId('RFD'),
          booking_id: bookingId || 'N/A',
          provider_id: providerId || 'N/A',
          user_email: userEmail,
          amount_pkr: compensationAmount,
          reason: 'Provider cancellation inconvenience credit',
          method: 'GharFix Wallet Credit',
          status: 'processed',
          created_at: new Date().toISOString(),
        })
      : null;

  return {
    status: 'rescheduled',
    new_provider_name: newProvName,
    promoted_waitlist: promotedWaitlist,
    promoted_booking: promotedBooking,
    new_booking: {
      booking_id: newBookingId,
      provider: newProvName,
      provider_id: newProvId,
      slot: newSlot,
      slot_label: newSlotLabel,
      date: bookingDate,
    },
    compensation: {
      eligible: action === 'provider_cancel',
      amount_pkr: compensationAmount,
      refund: compensationRefund,
    },
    antigravity_traces: [
      createTraceStep(
        1,
        'Cancellation & Reassignment',
        `Reassigned ${bookingId || 'booking'} to ${newProvName} (${newBookingId})`,
        `Evaluated ${alternatives.length} alternative(s) and selected ${newProvName} for ${newSlotLabel}.`,
        { old_provider_id: providerId, new_provider_id: newProvId, new_slot: newSlot }
      ),
    ],
  };
}

// ─── WF6: Dispute & Escalation Handler ────────────────────────────────────────

export async function handleDispute(body: any) {
  const disputeId = generateId('DSP');
  const disputeType = body.dispute_type || 'quality_complaint';
  const bookingId = body.booking_id || 'N/A';

  // Use the saved booking's provider and quoted price, not what the app sends.
  const booking = bookingId !== 'N/A' ? await getBookingById(bookingId) : null;
  const providerId = booking?.provider_id || body.provider_id || 'N/A';
  const providerName = booking?.provider_name || body.provider_name || 'Provider';
  const quotedPkr = booking?.price_pkr || Number(body.price_pkr || body.quoted_pkr) || 1500;
  const chargedPkr = Number(body.charged_pkr || body.final_price_pkr) || booking?.final_price_pkr || quotedPkr;
  const overrunMinutes = Number(body.overrun_minutes) || 0;
  const extraCharged = Math.max(0, chargedPkr - quotedPkr);

  const isOverrun = ['overrun', 'time_overrun', 'cost_overrun'].includes(disputeType);
  const escalated = ['no_show', 'price_disagreement', 'provider_cancelled', 'overrun', 'time_overrun', 'cost_overrun'].includes(disputeType);

  let overrunResolution: Record<string, any> | undefined;
  let refundAmount = 0;
  let refundReason = '';

  if (isOverrun) {
    // Up to 15% over the quote is allowed for a job that ran long; anything above that is refunded.
    const fairCap = Math.round(quotedPkr * 0.15);
    refundAmount = Math.max(0, extraCharged - fairCap);
    refundReason = refundAmount > 0
      ? `Overrun protection: PKR ${extraCharged} over quote, PKR ${fairCap} (15%) allowed, PKR ${refundAmount} refunded`
      : '';
    overrunResolution = {
      quoted_pkr: quotedPkr,
      charged_pkr: chargedPkr,
      overrun_minutes: overrunMinutes,
      fair_cap_pkr: fairCap,
      waived_or_refunded_pkr: refundAmount,
      note: extraCharged === 0
        ? 'You were charged the quoted price, so there is nothing to refund.'
        : refundAmount === 0
        ? `The extra PKR ${extraCharged} is within the 15% allowed for longer jobs.`
        : undefined,
    };
  } else if (disputeType === 'no_show' || disputeType === 'provider_cancelled') {
    refundAmount = quotedPkr;
    refundReason = `Full refund for ${disputeType.replace('_', ' ')}`;
  } else if (disputeType === 'price_disagreement') {
    refundAmount = extraCharged;
    refundReason = refundAmount > 0 ? `Refund of PKR ${extraCharged} charged above the quote` : '';
  } else if (body.request_refund) {
    refundAmount = Math.round(quotedPkr * 0.3);
    refundReason = 'Service quality partial refund';
  }

  const refund =
    refundAmount > 0
      ? await insertRefund({
          refund_id: generateId('RFD'),
          booking_id: bookingId,
          provider_id: providerId,
          user_email: body.user_email || '',
          amount_pkr: refundAmount,
          reason: refundReason,
          method: 'Original Payment / Instant Wallet Credit',
          status: 'approved',
          created_at: new Date().toISOString(),
        })
      : null;

  // Blacklist only after repeated serious problems; one complaint goes to human review.
  const SERIOUS = new Set(['no_show', 'price_disagreement', 'overrun', 'time_overrun', 'cost_overrun']);
  const priorDisputes = providerId !== 'N/A' ? await listDisputesByProvider(providerId) : [];
  // Count separate bookings, so several complaints about one job count once.
  const seriousBookings = new Set(priorDisputes.filter((d) => SERIOUS.has(d.dispute_type)).map((d) => d.booking_id));
  const noShowBookings = new Set(priorDisputes.filter((d) => d.dispute_type === 'no_show').map((d) => d.booking_id));
  if (SERIOUS.has(disputeType)) seriousBookings.add(bookingId);
  if (disputeType === 'no_show') noShowBookings.add(bookingId);
  const seriousTotal = seriousBookings.size;
  const noShowTotal = noShowBookings.size;
  const shouldBlacklist = providerId !== 'N/A' && (noShowTotal >= 2 || seriousTotal >= 3);

  const blacklistEntry = shouldBlacklist
    ? await blacklistProvider({
        provider_id: providerId,
        provider_name: providerName,
        reason: `Suspended after ${noShowTotal >= 2 ? `${noShowTotal} no-shows` : `${seriousTotal} serious complaints`}`,
        dispute_id: disputeId,
        blacklisted_at: new Date().toISOString(),
      })
    : null;

  const noRefundNote =
    !refund && (isOverrun || disputeType === 'price_disagreement') && extraCharged === 0
      ? ' You were charged the quoted price, so no refund is due.'
      : !refund && isOverrun
      ? ` The extra PKR ${extraCharged} is within the 15% allowed for longer jobs.`
      : '';
  const customerMessage = escalated
    ? `Ticket ${disputeId} has been escalated to our senior resolution team.${refund ? ` Refund ${refund.refund_id} (PKR ${refund.amount_pkr}) approved.` : noRefundNote}${blacklistEntry ? ` ${providerName} has been suspended from matching.` : ''}`
    : `Dispute ${disputeId} has been logged and resolved with a service quality review for ${providerName}.`;

  await insertDispute({
    dispute_id: disputeId,
    booking_id: bookingId,
    provider_id: providerId,
    provider_name: providerName,
    dispute_type: disputeType,
    custom_reason: body.custom_reason,
    user_email: body.user_email || '',
    status: escalated ? 'escalated_to_human' : 'dispute_resolved',
    customer_message: customerMessage,
  });

  const antigravityTraces: AntigravityTrace[] = [
    createTraceStep(
      1,
      'Dispute Classification',
      `Classified ${disputeType} for booking ${bookingId}`,
      `Severity requires ${escalated ? 'human escalation' : 'automated quality review'}.`,
      { dispute_type: disputeType, escalated }
    ),
    createTraceStep(
      2,
      'Automated Refund & Overrun Check',
      refund ? `Approved ${refund.refund_id} for PKR ${refund.amount_pkr}` : 'No monetary refund required',
      refund ? refund.reason : 'Standard quality review logged without charge adjustment.',
      overrunResolution || { refund_amount_pkr: refundAmount }
    ),
    createTraceStep(
      3,
      'Blacklist & Safety Enforcement',
      blacklistEntry ? `Suspended ${providerName} (${providerId})` : 'Provider stays active; complaint sent for human review',
      blacklistEntry
        ? blacklistEntry.reason
        : `Serious complaints: ${seriousTotal} (suspend at 3), no-shows: ${noShowTotal} (suspend at 2).`,
      { blacklisted: !!blacklistEntry, serious_complaints: seriousTotal, no_shows: noShowTotal }
    ),
  ];

  return {
    status: escalated ? 'escalated_to_human' : 'dispute_resolved',
    dispute_id: disputeId,
    customer_message: customerMessage,
    overrun_resolution: overrunResolution,
    refund,
    blacklisted: !!blacklistEntry,
    blacklist_entry: blacklistEntry,
    antigravity_traces: antigravityTraces,
  };
}

// ─── WF5: Live Service Tracking & Quality Handler ─────────────────────────────

export async function handleQuality(body: any) {
  const action = body.action || 'en_route';
  const bookingId = body.booking_id;
  const serviceType = body.service_type || 'Home Service';

  if (action === 'en_route') {
    const distanceKm = Number(body.distance_km) || 5;
    const etaMinutes = Math.max(8, Math.round(distanceKm * 3.5));
    const etaDate = new Date(Date.now() + 5 * 60 * 60 * 1000 + etaMinutes * 60 * 1000);
    const hh = etaDate.getUTCHours();
    const mm = etaDate.getUTCMinutes();
    const period = hh >= 12 ? 'PM' : 'AM';
    const hour = hh > 12 ? hh - 12 : hh === 0 ? 12 : hh;

    if (bookingId) {
      await updateBooking(bookingId, { tracking_stage: 'en_route' });
    }

    return {
      status: 'en_route',
      eta_minutes: etaMinutes,
      estimated_arrival_time: `${hour}:${String(mm).padStart(2, '0')} ${period}`,
      checklist_reminder: [
        `Clear access to the ${serviceType.toLowerCase()} work area`,
        'Keep your Booking ID ready for verification',
        'Verify provider badge upon arrival',
      ],
    };
  }

  if (action === 'arrived') {
    if (bookingId) {
      await updateBooking(bookingId, { tracking_stage: 'arrived' });
    }

    return {
      status: 'arrived',
      arrival_time: getCurrentPktTimeLabel(),
      service_checklist: [
        { step: 1, task: `Inspect ${serviceType} issue & explain root cause`, completed: false },
        { step: 2, task: 'Confirm parts/materials and final estimate before work', completed: false },
        { step: 3, task: 'Perform safe, standard-compliant repair', completed: false },
        { step: 4, task: 'Test operation under load with customer', completed: false },
        { step: 5, task: 'Clean workspace & hand over warranty summary', completed: false, photo_required: true },
      ],
    };
  }

  if (action === 'completed') {
    const finalPkr = Number(body.final_price_pkr ?? body.price_pkr) || 1200;
    if (bookingId) {
      await updateBooking(bookingId, {
        status: 'completed',
        tracking_stage: 'completed',
        final_price_pkr: finalPkr,
      });
    }

    return {
      status: 'completed',
      completion_time: getCurrentPktTimeLabel(),
      duration: '45 mins',
      payment: { final_pkr: finalPkr },
    };
  }

  if (action === 'feedback') {
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const providerId = body.provider_id || '';
    const escalate = rating <= 2;

    const rawMedia: string[] = Array.isArray(body.image_base64_array)
      ? body.image_base64_array
      : [];
    const savedMediaIds: string[] = [];
    for (const dataUrl of rawMedia) {
      if (typeof dataUrl === 'string' && dataUrl.length > 0) {
        const mediaId = generateId('MED');
        await insertEvidenceMedia({
          media_id: mediaId,
          booking_id: bookingId || 'N/A',
          provider_id: providerId,
          mime_type: dataUrl.startsWith('data:video/') ? 'video/mp4' : 'image/jpeg',
          data_url: dataUrl,
          uploaded_at: new Date().toISOString(),
        });
        savedMediaIds.push(mediaId);
      }
    }

    await insertFeedback({
      booking_id: bookingId || 'N/A',
      provider_id: providerId,
      user_email: body.user_email || '',
      rating,
      review: body.review || '',
      transcript_text: body.transcript_text || '',
      image_count: savedMediaIds.length || Number(body.image_count) || 0,
      evidence_media_ids: savedMediaIds,
      escalated: escalate,
    });

    if (bookingId) {
      await updateBooking(bookingId, { tracking_stage: 'feedback', status: 'completed' });
    }

    let newRating = rating;
    let delta = 0;

    if (providerId) {
      const prov = await getProviderById(providerId);
      if (prov) {
        const oldRating = Number(prov.rating) || 4.7;
        const count = Number(prov.review_count) || 20;
        const computed = Number(((oldRating * count + rating) / (count + 1)).toFixed(2));
        delta = Number((computed - oldRating).toFixed(2));
        newRating = computed;
        await updateProviderStats(providerId, {
          rating: computed,
          review_count: count + 1,
        });
      }
    }

    if (escalate) {
      await insertDispute({
        dispute_id: generateId('DSP'),
        booking_id: bookingId || 'N/A',
        provider_id: providerId || 'N/A',
        provider_name: body.provider_name || 'Provider',
        dispute_type: 'quality_complaint',
        custom_reason: body.review || `Low rating (${rating}/5) submitted by user`,
        user_email: body.user_email || '',
        status: 'escalated_to_human',
        customer_message: 'Auto-escalated from low service rating.',
      });
    }

    return {
      status: 'feedback_saved',
      escalate_to_wf6: escalate,
      evidence_media_ids: savedMediaIds,
      persisted_media_count: savedMediaIds.length,
      customer_message: escalate
        ? 'Thank you for your honest feedback. Our quality assurance team has flagged this job for immediate follow-up.'
        : 'Thank you for rating your GharFix Pro! Your feedback helps maintain high service quality.',
      reputation_update: {
        new_rating: newRating,
        delta,
        direction: delta >= 0 ? 'Up' : 'Down',
      },
    };
  }

  if (action === 'get_evidence' && bookingId) {
    const media = await listEvidenceMediaByBooking(bookingId);
    return { status: 'ok', booking_id: bookingId, evidence_media: media };
  }

  return { status: 'ok' };
}

// ─── WF8: Provider Dashboard Handler ──────────────────────────────────────────

export async function handleProviderDashboard(body: any) {
  const providerId = body.provider_id;
  if (!providerId) {
    return { status: 'validation_error', message: 'provider_id is required.' };
  }

  const provider = await getProviderById(providerId);
  const bookings = await listBookingsByProvider(providerId);
  const feedbackRows = await listFeedbackByProvider(providerId);

  const today = getTodayDateString();
  const maxCapacity = provider?.max_daily_capacity || 6;
  const allSlots = provider?.availability_slots || ['09:00', '11:00', '14:00', '16:00', '18:00'];

  const todayConfirmed = bookings.filter(
    (b) => b.booking_date === today && (b.status === 'confirmed' || b.status === 'rescheduled')
  );
  const bookedSlots = todayConfirmed.map((b) => b.slot);
  const openSlots = allSlots.filter((s) => !bookedSlots.includes(s));

  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  // Real figures only. A new provider sees zeros and an empty state, not sample numbers.
  const totalCompletedJobs = completedBookings.length;
  const totalEarningsPkr = completedBookings.reduce(
    (sum, b) => sum + Number(b.final_price_pkr || b.price_pkr || 0),
    0
  );
  const avgPerJob = totalCompletedJobs > 0 ? Math.round(totalEarningsPkr / totalCompletedJobs) : 0;

  const allPlatformBookings = await listAllBookings();
  const platformCompleted = allPlatformBookings.filter(
    (b) => b.status === 'completed' && normalizeStr(b.service_type) === normalizeStr(provider?.service_type || '')
  );
  const platformAvg =
    platformCompleted.length > 0
      ? Math.round(platformCompleted.reduce((s2, b) => s2 + Number(b.final_price_pkr || b.price_pkr || 0), 0) / platformCompleted.length)
      : provider?.base_rate_pkr || 0;
  const earningIndex = avgPerJob > 0 && platformAvg > 0 ? Number((avgPerJob / platformAvg).toFixed(2)) : null;

  const avgRating =
    feedbackRows.length > 0
      ? Number((feedbackRows.reduce((s, f) => s + f.rating, 0) / feedbackRows.length).toFixed(2))
      : Number(provider?.rating || 0);

  const totalRatings = (provider?.review_count || 0) + feedbackRows.length;
  const cancellationRate =
    bookings.length > 0
      ? Number(((cancelledBookings.length / bookings.length) * 100).toFixed(1))
      : 0;

  const utilizationPct = Math.min(100, Math.round((todayConfirmed.length / maxCapacity) * 100));

  // Live demand from real platform bookings for this service & city
  const svcNorm = normalizeStr(provider?.service_type || '');
  const cityNorm = normalizeStr(provider?.city || '');
  const matchingActive = allPlatformBookings.filter(
    (b) =>
      b.booking_date === today &&
      b.status !== 'cancelled' &&
      (!svcNorm || normalizeStr(b.service_type) === svcNorm) &&
      (!cityNorm || normalizeStr(b.location).includes(cityNorm))
  );
  const currentDemandLevel: 'high' | 'moderate' | 'low' =
    matchingActive.length >= 5 ? 'high' : matchingActive.length >= 2 ? 'moderate' : 'low';

  const morningCount = matchingActive.filter((b) => slotToMinutes(b.slot) < 720).length;
  const afternoonCount = matchingActive.filter((b) => {
    const m = slotToMinutes(b.slot);
    return m >= 720 && m < 960;
  }).length;
  const eveningCount = matchingActive.filter((b) => slotToMinutes(b.slot) >= 960).length;

  const predictedPeakWindows = [
    {
      window: '09:00 – 12:00 (Morning)',
      expected_requests: morningCount,
      surge_multiplier: 1.2,
      recommended_action: openSlots.some((s) => slotToMinutes(s) < 720)
        ? 'Keep morning slots open for +20% peak surge'
        : 'Morning capacity filled',
    },
    {
      window: '12:00 – 16:00 (Afternoon)',
      expected_requests: afternoonCount,
      surge_multiplier: 1.0,
      recommended_action: 'Offer budget/off-peak slots to fill idle hours',
    },
    {
      window: '16:00 – 20:00 (Evening)',
      expected_requests: eveningCount,
      surge_multiplier: 1.2,
      recommended_action: 'Highest conversion window (+20% PKT surge)',
    },
  ];

  // Jobs already booked for today and tomorrow.
  const tomorrow = addDays(today, 1);
  const upcoming = bookings.filter(
    (b) => (b.booking_date === today || b.booking_date === tomorrow) && (b.status === 'confirmed' || b.status === 'rescheduled')
  );
  const next24hProjectedJobs = upcoming.length;
  const projectedEarningsPkr = upcoming.reduce((s2, b) => s2 + Number(b.price_pkr || 0), 0);
  const isNewProvider = bookings.length === 0;

  return {
    provider_id: providerId,
    provider_name: provider?.name || `Provider (${providerId})`,
    is_new_provider: isNewProvider,
    empty_state_message: isNewProvider
      ? 'No jobs yet. Keep your slots open and your first bookings will show up here.'
      : null,
    workload: {
      bookings_today: todayConfirmed.length,
      max_capacity: maxCapacity,
      utilization_rate_pct: utilizationPct,
      status: utilizationPct >= 80 ? 'BUSY' : utilizationPct > 0 ? 'ACTIVE' : 'AVAILABLE',
      slots_booked_today: bookedSlots,
      slots_open_today: openSlots,
      slots_remaining: openSlots.length,
    },
    earnings: {
      total_completed_jobs: totalCompletedJobs,
      total_earnings_pkr: totalEarningsPkr,
      avg_per_job_pkr: avgPerJob,
      platform_avg_pkr: platformAvg,
      earning_index: earningIndex,
      earning_fairness: earningIndex === null ? 'NO JOBS YET' : earningIndex >= 0.95 ? 'OPTIMAL' : 'BELOW AVG',
    },
    reputation: {
      avg_rating: avgRating,
      total_ratings: totalRatings,
      reputation_health: avgRating >= 4.7 ? 'EXCELLENT' : avgRating >= 4.2 ? 'GOOD' : 'NEEDS ATTENTION',
    },
    cancellations: {
      total_cancelled: cancelledBookings.length,
      cancellation_rate_pct: cancellationRate,
      status: cancellationRate <= 5 ? 'GOOD' : 'WARNING',
    },
    demand_forecast: {
      current_demand_level: currentDemandLevel,
      active_city_requests_today: matchingActive.length,
      next_24h_projected_jobs: next24hProjectedJobs,
      projected_earnings_pkr: projectedEarningsPkr,
      predicted_peak_windows: predictedPeakWindows,
    },
    optimization_tips: [
      `${currentDemandLevel.toUpperCase()} demand: ${matchingActive.length} booking(s) today for ${provider?.service_type || 'your service'} in ${provider?.city || 'your area'}; you have ${next24hProjectedJobs} job(s) booked for today and tomorrow (PKR ${projectedEarningsPkr.toLocaleString()}).`,
      `Keep ${openSlots.slice(0, 2).map(formatSlotLabel).join(' & ') || 'evening'} slots open for peak demand (+20% surge earnings).`,
      'Complete the 5-step arrival checklist with final photo proof to unlock top search ranking.',
    ],
  };
}

// ─── Voice Audio Transcription Fallback (Gemini Multimodal) ───────────────────

export async function handleTranscribe(body: any) {
  const audioBase64 = body.audio_base64;
  const mimeType = body.mime_type || 'audio/webm';
  const language = body.language || 'english';

  if (!audioBase64) {
    return { status: 'error', message: 'No audio data received.' };
  }

  const apiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      status: 'unavailable',
      message: 'Voice transcription requires Chrome/Edge or a valid GEMINI_API_KEY. Please type your request.',
    };
  }
  if (!allowGeminiGlobally()) {
    return {
      status: 'unavailable',
      message: 'Voice typing is busy right now. Please type your request.',
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const langHint =
      language === 'urdu'
        ? 'Transcribe accurately in Urdu script (or Roman Urdu/English if spoken in English).'
        : 'Transcribe accurately in English or Roman Urdu as spoken.';

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data: audioBase64, mimeType } },
            { text: `${langHint} Return ONLY the spoken transcript text with no quotes or explanation.` },
          ],
        },
      ],
    });

    const transcript = (response.text || '').trim();
    if (!transcript) {
      return { status: 'error', message: 'Could not hear clear speech. Please try again.' };
    }
    return { status: 'ok', transcript };
  } catch (err: any) {
    const msg = String(err?.message || '');
    console.error('[Transcribe] Gemini error:', msg);
    if (msg.includes('403') || msg.includes('PERMISSION_DENIED') || msg.includes('API_KEY')) {
      return {
        status: 'unavailable',
        message: 'Speech service is blocked or API key lacks permission. Please use Chrome/Edge or type your request.',
      };
    }
    return {
      status: 'error',
      message: 'Voice transcription failed. Please type your request or try again.',
    };
  }
}

// ─── Gemini backup parser ─────────────────────────────────────────────────────
// Used by the app only when the rule-based parser could not find a service.
// Gemini's answer is checked against the known service/city/area lists, so it
// can never invent a city or service.

export async function handleParse(body: any) {
  const text = String(body.raw_message || '').trim();
  const empty = { status: 'unparsed', service_types: [], city: null, area: null };
  if (text.length < 3) return empty;

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || !allowGeminiGlobally()) return empty;

  const services = Object.keys(serviceAliases);
  const cities = Object.keys(cityAliases).map((c) => c.replace(/_/g, ' '));
  const areas = Object.keys(areaAliases);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await Promise.race([
      ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents:
          `A customer in Pakistan wrote (Urdu, Roman Urdu or English): ${JSON.stringify(text)}\n` +
          `Pick the home services they need ONLY from this list: ${JSON.stringify(services)}.\n` +
          `If they named a city from this list, give it: ${JSON.stringify(cities)}.\n` +
          `If they named an area from this list, give it: ${JSON.stringify(areas)}.\n` +
          `Use null when a value was not clearly said. Never guess a place.\n` +
          `Return JSON only: {"service_types": string[], "city": string|null, "area": string|null}`,
        config: { responseMimeType: 'application/json', temperature: 0 },
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
    ]);
    if (!response || !('text' in response) || !response.text) return empty;
    const parsed = JSON.parse(response.text);

    const svcLower = new Map(services.map((s) => [s.toLowerCase(), s]));
    const service_types: string[] = Array.isArray(parsed.service_types)
      ? parsed.service_types
          .map((s: any) => svcLower.get(String(s).toLowerCase()))
          .filter((s: string | undefined): s is string => !!s)
          .slice(0, 3)
      : [];
    const city = cities.find((c) => c.toLowerCase() === String(parsed.city || '').toLowerCase()) || null;
    const area = areas.find((a) => a.toLowerCase() === String(parsed.area || '').toLowerCase()) || null;

    return {
      status: service_types.length > 0 ? 'parsed' : 'unparsed',
      service_types: Array.from(new Set(service_types)),
      city: city || getCityForArea(area),
      area,
      source: 'gemini',
    };
  } catch {
    return empty;
  }
}
