-- KhidmatGaar / GharFix — Supabase PostgreSQL Schema & Seed Data
-- Run this entire script once in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Service Providers Table
CREATE TABLE IF NOT EXISTS public.providers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  city TEXT NOT NULL,
  area TEXT NOT NULL,
  address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL DEFAULT 31.5204,
  lng DOUBLE PRECISION NOT NULL DEFAULT 74.3587,
  rating NUMERIC(3,2) NOT NULL DEFAULT 4.70,
  review_count INTEGER NOT NULL DEFAULT 25,
  base_rate_pkr INTEGER NOT NULL DEFAULT 1000,
  verified BOOLEAN NOT NULL DEFAULT true,
  reliability_score NUMERIC(4,2) NOT NULL DEFAULT 0.94,
  cancellation_rate NUMERIC(5,2) NOT NULL DEFAULT 2.00,
  max_daily_capacity INTEGER NOT NULL DEFAULT 6,
  availability_slots JSONB NOT NULL DEFAULT '["09:00","11:00","14:00","16:00","18:00"]'::jsonb,
  phone TEXT DEFAULT '+92-300-0000000',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  booking_id TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  location TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  slot TEXT NOT NULL,
  slot_label TEXT,
  price_pkr INTEGER NOT NULL DEFAULT 0,
  final_price_pkr INTEGER,
  user_name TEXT DEFAULT 'Guest User',
  user_email TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'confirmed',
  tracking_stage TEXT NOT NULL DEFAULT 'confirmed',
  cancellation_reason TEXT,
  rescheduled_from TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_bookings_provider_date_slot
  ON public.bookings (provider_id, booking_date, slot);

-- 3. Disputes Table
CREATE TABLE IF NOT EXISTS public.disputes (
  dispute_id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  dispute_type TEXT NOT NULL,
  custom_reason TEXT,
  user_email TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'dispute_resolved',
  customer_message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Service Feedback & Ratings Table
CREATE TABLE IF NOT EXISTS public.service_feedback (
  id BIGSERIAL PRIMARY KEY,
  booking_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  user_email TEXT DEFAULT '',
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  review TEXT,
  transcript_text TEXT,
  image_count INTEGER NOT NULL DEFAULT 0,
  evidence_media_ids JSONB DEFAULT '[]'::jsonb,
  escalated BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Waitlists Table
CREATE TABLE IF NOT EXISTS public.waitlists (
  waitlist_id TEXT PRIMARY KEY,
  provider_id TEXT NOT NULL,
  provider_name TEXT NOT NULL,
  service_type TEXT NOT NULL,
  location TEXT NOT NULL,
  booking_date TEXT NOT NULL,
  slot TEXT NOT NULL,
  user_name TEXT DEFAULT 'Guest User',
  user_email TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'waiting',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Refunds Table
CREATE TABLE IF NOT EXISTS public.refunds (
  refund_id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  user_email TEXT DEFAULT '',
  amount_pkr INTEGER NOT NULL DEFAULT 0,
  reason TEXT NOT NULL,
  method TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'approved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Provider Blacklist Table
CREATE TABLE IF NOT EXISTS public.provider_blacklist (
  provider_id TEXT PRIMARY KEY,
  provider_name TEXT NOT NULL,
  reason TEXT NOT NULL,
  dispute_id TEXT,
  blacklisted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Evidence Media Table
CREATE TABLE IF NOT EXISTS public.evidence_media (
  media_id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL,
  provider_id TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  data_url TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS) with server-accessible policies
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waitlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refunds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.provider_blacklist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_media ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow public read providers') THEN
    CREATE POLICY "Allow public read providers" ON public.providers FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow service operations providers') THEN
    CREATE POLICY "Allow service operations providers" ON public.providers FOR UPDATE USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access bookings') THEN
    CREATE POLICY "Allow API access bookings" ON public.bookings FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access disputes') THEN
    CREATE POLICY "Allow API access disputes" ON public.disputes FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access feedback') THEN
    CREATE POLICY "Allow API access feedback" ON public.service_feedback FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access waitlists') THEN
    CREATE POLICY "Allow API access waitlists" ON public.waitlists FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access refunds') THEN
    CREATE POLICY "Allow API access refunds" ON public.refunds FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access provider_blacklist') THEN
    CREATE POLICY "Allow API access provider_blacklist" ON public.provider_blacklist FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow API access evidence_media') THEN
    CREATE POLICY "Allow API access evidence_media" ON public.evidence_media FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;

-- 5. Seed Initial Pakistani Home Service Providers
INSERT INTO public.providers (id, name, service_type, city, area, address, lat, lng, rating, review_count, base_rate_pkr, verified, reliability_score, cancellation_rate, availability_slots)
VALUES
  -- Lahore
  ('prov_lhr_elec_1', 'Tariq Bijli & UPS Experts', 'Electrician', 'Lahore', 'DHA Lahore', 'Phase 4 Commercial, DHA Lahore', 31.4697, 74.3762, 4.90, 142, 1200, true, 0.97, 1.5, '["09:00","11:00","14:00","16:00","18:00"]'::jsonb),
  ('prov_lhr_elec_2', 'Al-Madina Electrical Solutions', 'Electrician', 'Lahore', 'Johar Town', 'Block G3 Market, Johar Town, Lahore', 31.4622, 74.2728, 4.75, 98, 1000, true, 0.94, 2.5, '["10:00","12:00","15:00","17:00"]'::jsonb),
  ('prov_lhr_elec_3', 'Lahore Master Wiring Co.', 'Electrician', 'Lahore', 'Model Town', 'C-Block Market, Model Town, Lahore', 31.4805, 74.3239, 4.60, 64, 900, true, 0.91, 4.0, '["09:00","13:00","16:00","19:00"]'::jsonb),
  ('prov_lhr_plum_1', 'Ustad Akram Plumbing Services', 'Plumber', 'Lahore', 'Johar Town', 'Block H2, Johar Town, Lahore', 31.4670, 74.2680, 4.88, 119, 1100, true, 0.96, 1.8, '["09:00","11:00","14:00","16:00"]'::jsonb),
  ('prov_lhr_plum_2', 'Ravi Sanitary & Pipe Care', 'Plumber', 'Lahore', 'DHA Lahore', 'Phase 5 CCA, DHA Lahore', 31.4650, 74.4010, 4.70, 81, 1250, true, 0.93, 3.0, '["10:00","13:00","15:00","18:00"]'::jsonb),
  ('prov_lhr_plum_3', 'Pak LeakFix Specialists', 'Plumber', 'Lahore', 'Bahria Town Lahore', 'Sector C Commercial, Bahria Town, Lahore', 31.3676, 74.1812, 4.55, 53, 950, false, 0.89, 4.5, '["11:00","14:00","17:00"]'::jsonb),
  ('prov_lhr_ac_1', 'CoolBreeze AC & Inverter Tech', 'AC Repair', 'Lahore', 'DHA Lahore', 'Phase 6 Main Blvd, DHA Lahore', 31.4718, 74.4420, 4.92, 204, 1800, true, 0.98, 1.0, '["09:00","11:00","14:00","16:00","18:00"]'::jsonb),
  ('prov_lhr_ac_2', 'Hafeez Cooling Center', 'AC Repair', 'Lahore', 'Gulshan-e-Ravi', 'Main Boulevard, Gulshan-e-Ravi, Lahore', 31.5471, 74.2890, 4.78, 130, 1500, true, 0.95, 2.0, '["10:00","12:00","15:00","17:00"]'::jsonb),
  ('prov_lhr_carp_1', 'Chiniot Woodworks & Repair', 'Carpenter', 'Lahore', 'Model Town', 'Link Road, Model Town, Lahore', 31.4830, 74.3160, 4.82, 76, 1400, true, 0.94, 2.0, '["09:00","12:00","15:00"]'::jsonb),
  ('prov_lhr_paint_1', 'RangSaaz Home Painters', 'Painter', 'Lahore', 'Johar Town', 'Allah Hoo Chowk, Johar Town, Lahore', 31.4691, 74.2899, 4.76, 61, 2000, true, 0.93, 2.5, '["09:00","13:00","16:00"]'::jsonb),
  ('prov_lhr_frid_1', 'Arctic Fridge & Deep Freezer Fix', 'Fridge Repair', 'Lahore', 'Iqbal Town', 'Moon Market, Allama Iqbal Town, Lahore', 31.5120, 74.2850, 4.84, 88, 1500, true, 0.95, 1.5, '["10:00","12:00","15:00","18:00"]'::jsonb),
  ('prov_lhr_clean_1', 'SafaiGhar Deep Cleaning', 'Cleaner', 'Lahore', 'DHA Lahore', 'Y-Block Commercial, DHA Phase 3, Lahore', 31.4750, 74.3790, 4.86, 112, 1800, true, 0.96, 1.5, '["09:00","11:00","14:00","16:00"]'::jsonb),

  -- Karachi
  ('prov_khi_elec_1', 'Karachi SafeVolt Electricians', 'Electrician', 'Karachi', 'DHA Karachi', 'Khayaban-e-Ittehad, Phase 6 DHA, Karachi', 24.7937, 67.0645, 4.89, 165, 1300, true, 0.96, 1.5, '["09:00","11:00","14:00","16:00","18:00"]'::jsonb),
  ('prov_khi_elec_2', 'Clifton Power & Solar Fix', 'Electrician', 'Karachi', 'Clifton', 'Block 4, Clifton, Karachi', 24.8138, 67.0299, 4.74, 92, 1150, true, 0.93, 2.5, '["10:00","13:00","16:00"]'::jsonb),
  ('prov_khi_plum_1', 'Sindh Pipe & Tank Masters', 'Plumber', 'Karachi', 'Gulshan-e-Iqbal', 'Block 13-D, Gulshan-e-Iqbal, Karachi', 24.9204, 67.0921, 4.83, 108, 1150, true, 0.95, 2.0, '["09:00","12:00","15:00","18:00"]'::jsonb),
  ('prov_khi_plum_2', 'SeaBreeze Sanitary Works', 'Plumber', 'Karachi', 'PECHS', 'Tariq Road, PECHS Block 2, Karachi', 24.8719, 67.0596, 4.68, 74, 1050, true, 0.92, 3.0, '["10:00","14:00","17:00"]'::jsonb),
  ('prov_khi_ac_1', 'Mehran Chill AC Technicians', 'AC Repair', 'Karachi', 'DHA Karachi', 'Badar Commercial, DHA Phase 5, Karachi', 24.7980, 67.0490, 4.91, 215, 1850, true, 0.98, 1.2, '["09:00","11:00","14:00","16:00","18:00"]'::jsonb),
  ('prov_khi_ac_2', 'Nazimabad HVAC & Gas Refill', 'AC Repair', 'Karachi', 'North Nazimabad', 'Block H, North Nazimabad, Karachi', 24.9400, 67.0440, 4.72, 87, 1550, true, 0.94, 2.2, '["10:00","13:00","16:00"]'::jsonb),

  -- Islamabad & Rawalpindi
  ('prov_isb_elec_1', 'Capital ElectroCare Islamabad', 'Electrician', 'Islamabad', 'F-7', 'Jinnah Super Market, F-7 Markaz, Islamabad', 33.7215, 73.0561, 4.93, 154, 1350, true, 0.98, 1.0, '["09:00","11:00","14:00","16:00","18:00"]'::jsonb),
  ('prov_isb_elec_2', 'Margalla Wiring & Breaker Tech', 'Electrician', 'Islamabad', 'G-11', 'G-11 Markaz, Islamabad', 33.6682, 72.9990, 4.76, 84, 1150, true, 0.94, 2.0, '["10:00","13:00","15:00","17:00"]'::jsonb),
  ('prov_isb_plum_1', 'Potohar Plumbing & Geyser Fix', 'Plumber', 'Islamabad', 'F-10', 'F-10 Markaz, Islamabad', 33.6914, 73.0124, 4.87, 118, 1200, true, 0.96, 1.5, '["09:00","11:00","14:00","16:00"]'::jsonb),
  ('prov_isb_ac_1', 'Islamabad Climate Pro HVAC', 'AC Repair', 'Islamabad', 'F-6', 'Super Market, F-6 Markaz, Islamabad', 33.7294, 73.0753, 4.89, 132, 1800, true, 0.97, 1.5, '["09:00","12:00","15:00","18:00"]'::jsonb),
  ('prov_rwp_elec_1', 'Pindi Rapid Electric Works', 'Electrician', 'Rawalpindi', 'Bahria Town Rawalpindi', 'Phase 7 Civic Center, Bahria Town, Rawalpindi', 33.5245, 73.0954, 4.82, 95, 1100, true, 0.95, 2.0, '["09:00","11:00","14:00","17:00"]'::jsonb),
  ('prov_rwp_plum_1', 'Saddar Master Plumber', 'Plumber', 'Rawalpindi', 'Saddar Rawalpindi', 'Bank Road, Saddar, Rawalpindi', 33.5973, 73.0531, 4.77, 79, 1000, true, 0.93, 2.5, '["10:00","12:00","15:00","18:00"]'::jsonb),

  -- Faisalabad & Multan & Peshawar
  ('prov_fsd_elec_1', 'Lyallpur Power & Loom Electric', 'Electrician', 'Faisalabad', 'Peoples Colony', 'D-Ground, Peoples Colony No. 1, Faisalabad', 31.4106, 73.1128, 4.85, 89, 950, true, 0.95, 1.8, '["09:00","11:00","14:00","16:00"]'::jsonb),
  ('prov_fsd_plum_1', 'Chenab Sanitary & Plumber Co.', 'Plumber', 'Faisalabad', 'Peoples Colony', 'Susan Road, Madina Town, Faisalabad', 31.4180, 73.1200, 4.74, 63, 900, true, 0.93, 2.5, '["10:00","13:00","16:00"]'::jsonb),
  ('prov_mtn_ac_1', 'Multan Solar & AC Specialists', 'AC Repair', 'Multan', 'Cantt Multan', 'Abdali Road, Multan Cantt', 30.1984, 71.4480, 4.88, 105, 1500, true, 0.96, 1.5, '["09:00","11:00","14:00","17:00"]'::jsonb),
  ('prov_pew_elec_1', 'Khyber Home Electricians', 'Electrician', 'Peshawar', 'Hayatabad', 'Phase 3 Chowk, Hayatabad, Peshawar', 33.9791, 71.4472, 4.81, 72, 1000, true, 0.94, 2.0, '["09:00","12:00","15:00","17:00"]'::jsonb)
ON CONFLICT (id) DO NOTHING;
