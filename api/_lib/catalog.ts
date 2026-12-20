export interface ProviderRecord {
  id: string;
  name: string;
  service_type: string;
  city: string;
  area: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
  review_count: number;
  base_rate_pkr: number;
  verified: boolean;
  reliability_score: number;
  cancellation_rate: number;
  max_daily_capacity: number;
  availability_slots: string[];
  phone?: string;
  tools?: string[];
  certifications?: string[];
  experience_years?: number;
  specializations?: string[];
  last_review_days_ago?: number;
}

export const DEFAULT_SLOTS = ['09:00', '11:00', '14:00', '16:00', '18:00'];

export const SERVICE_BASE_RATES: Record<string, number> = {
  Electrician: 1100,
  Plumber: 1050,
  'AC Repair': 1650,
  Carpenter: 1350,
  Painter: 1900,
  'Fridge Repair': 1450,
  'Washing Machine Repair': 1400,
  'Microwave Repair': 1100,
  'Oven Repair': 1200,
  'Water Dispenser Repair': 1000,
  'Dishwasher Repair': 1500,
  'Iron Repair': 650,
  'Phone Repair': 1200,
  'Computer Repair': 1300,
  'Pest Control': 2200,
  Cook: 1500,
  Maid: 1200,
  Laundry: 800,
  'Deep Cleaning': 2500,
  'Water Tank Cleaning': 1800,
  Gardener: 1000,
  Driver: 1500,
  'Security Guard': 1800,
  Tutor: 1500,
  Beautician: 2000,
  'Generator Mechanic': 1600,
  'Car Mechanic': 1500,
  'Bike Mechanic': 800,
  'Puncture Repair': 500,
  'Car Wash': 700,
  'Car Towing': 2500,
  Nurse: 1800,
  Physiotherapist: 2000,
  'Doctor Home Visit': 2500,
  Caretaker: 1800,
  'Lab Test': 1200,
  'CCTV Installation': 2800,
  'Networking & Wifi': 1100,
  'Solar Installation': 3500,
  Mason: 1800,
  Tiler: 2000,
  Welder: 1500,
  'False Ceiling': 2800,
  Waterproofing: 3000,
  'Interior Designer': 4000,
  Mechanic: 1400,
  Cleaner: 1600,
  'Appliance Repair': 1400,
  'TV Repair': 1300,
  'Geyser Repair': 1250,
  'Internet Tech': 1000,
  'Solar Panel': 2500,
  'Home Care': 1800,
};

export const SEED_PROVIDERS: ProviderRecord[] = [
  // Lahore
  {
    id: 'prov_lhr_elec_1',
    name: 'Tariq Bijli & UPS Experts',
    service_type: 'Electrician',
    city: 'Lahore',
    area: 'DHA Lahore',
    address: 'Phase 4 Commercial, DHA Lahore',
    lat: 31.4697,
    lng: 74.3762,
    rating: 4.9,
    review_count: 142,
    base_rate_pkr: 1200,
    verified: true,
    reliability_score: 0.97,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
  },
  {
    id: 'prov_lhr_elec_2',
    name: 'Al-Madina Electrical Solutions',
    service_type: 'Electrician',
    city: 'Lahore',
    area: 'Johar Town',
    address: 'Block G3 Market, Johar Town, Lahore',
    lat: 31.4622,
    lng: 74.2728,
    rating: 4.75,
    review_count: 98,
    base_rate_pkr: 1000,
    verified: true,
    reliability_score: 0.94,
    cancellation_rate: 2.5,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '12:00', '15:00', '17:00'],
  },
  {
    id: 'prov_lhr_elec_3',
    name: 'Lahore Master Wiring Co.',
    service_type: 'Electrician',
    city: 'Lahore',
    area: 'Model Town',
    address: 'C-Block Market, Model Town, Lahore',
    lat: 31.4805,
    lng: 74.3239,
    rating: 4.6,
    review_count: 64,
    base_rate_pkr: 900,
    verified: true,
    reliability_score: 0.91,
    cancellation_rate: 4.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '13:00', '16:00', '19:00'],
  },
  {
    id: 'prov_lhr_plum_1',
    name: 'Ustad Akram Plumbing Services',
    service_type: 'Plumber',
    city: 'Lahore',
    area: 'Johar Town',
    address: 'Block H2, Johar Town, Lahore',
    lat: 31.467,
    lng: 74.268,
    rating: 4.88,
    review_count: 119,
    base_rate_pkr: 1100,
    verified: true,
    reliability_score: 0.96,
    cancellation_rate: 1.8,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00'],
  },
  {
    id: 'prov_lhr_plum_2',
    name: 'Ravi Sanitary & Pipe Care',
    service_type: 'Plumber',
    city: 'Lahore',
    area: 'DHA Lahore',
    address: 'Phase 5 CCA, DHA Lahore',
    lat: 31.465,
    lng: 74.401,
    rating: 4.7,
    review_count: 81,
    base_rate_pkr: 1250,
    verified: true,
    reliability_score: 0.93,
    cancellation_rate: 3.0,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '13:00', '15:00', '18:00'],
  },
  {
    id: 'prov_lhr_plum_3',
    name: 'Pak LeakFix Specialists',
    service_type: 'Plumber',
    city: 'Lahore',
    area: 'Bahria Town Lahore',
    address: 'Sector C Commercial, Bahria Town, Lahore',
    lat: 31.3676,
    lng: 74.1812,
    rating: 4.55,
    review_count: 53,
    base_rate_pkr: 950,
    verified: false,
    reliability_score: 0.89,
    cancellation_rate: 4.5,
    max_daily_capacity: 5,
    availability_slots: ['11:00', '14:00', '17:00'],
  },
  {
    id: 'prov_lhr_ac_1',
    name: 'CoolBreeze AC & Inverter Tech',
    service_type: 'AC Repair',
    city: 'Lahore',
    area: 'DHA Lahore',
    address: 'Phase 6 Main Blvd, DHA Lahore',
    lat: 31.4718,
    lng: 74.442,
    rating: 4.92,
    review_count: 204,
    base_rate_pkr: 1800,
    verified: true,
    reliability_score: 0.98,
    cancellation_rate: 1.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
  },
  {
    id: 'prov_lhr_ac_2',
    name: 'Hafeez Cooling Center',
    service_type: 'AC Repair',
    city: 'Lahore',
    area: 'Gulshan-e-Ravi',
    address: 'Main Boulevard, Gulshan-e-Ravi, Lahore',
    lat: 31.5471,
    lng: 74.289,
    rating: 4.78,
    review_count: 130,
    base_rate_pkr: 1500,
    verified: true,
    reliability_score: 0.95,
    cancellation_rate: 2.0,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '12:00', '15:00', '17:00'],
  },
  {
    id: 'prov_lhr_carp_1',
    name: 'Chiniot Woodworks & Repair',
    service_type: 'Carpenter',
    city: 'Lahore',
    area: 'Model Town',
    address: 'Link Road, Model Town, Lahore',
    lat: 31.483,
    lng: 74.316,
    rating: 4.82,
    review_count: 76,
    base_rate_pkr: 1400,
    verified: true,
    reliability_score: 0.94,
    cancellation_rate: 2.0,
    max_daily_capacity: 5,
    availability_slots: ['09:00', '12:00', '15:00'],
  },
  {
    id: 'prov_lhr_paint_1',
    name: 'RangSaaz Home Painters',
    service_type: 'Painter',
    city: 'Lahore',
    area: 'Johar Town',
    address: 'Allah Hoo Chowk, Johar Town, Lahore',
    lat: 31.4691,
    lng: 74.2899,
    rating: 4.76,
    review_count: 61,
    base_rate_pkr: 2000,
    verified: true,
    reliability_score: 0.93,
    cancellation_rate: 2.5,
    max_daily_capacity: 4,
    availability_slots: ['09:00', '13:00', '16:00'],
  },
  {
    id: 'prov_lhr_frid_1',
    name: 'Arctic Fridge & Deep Freezer Fix',
    service_type: 'Fridge Repair',
    city: 'Lahore',
    area: 'Iqbal Town',
    address: 'Moon Market, Allama Iqbal Town, Lahore',
    lat: 31.512,
    lng: 74.285,
    rating: 4.84,
    review_count: 88,
    base_rate_pkr: 1500,
    verified: true,
    reliability_score: 0.95,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '12:00', '15:00', '18:00'],
  },
  {
    id: 'prov_lhr_clean_1',
    name: 'SafaiGhar Deep Cleaning',
    service_type: 'Cleaner',
    city: 'Lahore',
    area: 'DHA Lahore',
    address: 'Y-Block Commercial, DHA Phase 3, Lahore',
    lat: 31.475,
    lng: 74.379,
    rating: 4.86,
    review_count: 112,
    base_rate_pkr: 1800,
    verified: true,
    reliability_score: 0.96,
    cancellation_rate: 1.5,
    max_daily_capacity: 5,
    availability_slots: ['09:00', '11:00', '14:00', '16:00'],
  },

  // Karachi
  {
    id: 'prov_khi_elec_1',
    name: 'Karachi SafeVolt Electricians',
    service_type: 'Electrician',
    city: 'Karachi',
    area: 'DHA Karachi',
    address: 'Khayaban-e-Ittehad, Phase 6 DHA, Karachi',
    lat: 24.7937,
    lng: 67.0645,
    rating: 4.89,
    review_count: 165,
    base_rate_pkr: 1300,
    verified: true,
    reliability_score: 0.96,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
  },
  {
    id: 'prov_khi_elec_2',
    name: 'Clifton Power & Solar Fix',
    service_type: 'Electrician',
    city: 'Karachi',
    area: 'Clifton',
    address: 'Block 4, Clifton, Karachi',
    lat: 24.8138,
    lng: 67.0299,
    rating: 4.74,
    review_count: 92,
    base_rate_pkr: 1150,
    verified: true,
    reliability_score: 0.93,
    cancellation_rate: 2.5,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '13:00', '16:00'],
  },
  {
    id: 'prov_khi_plum_1',
    name: 'Sindh Pipe & Tank Masters',
    service_type: 'Plumber',
    city: 'Karachi',
    area: 'Gulshan-e-Iqbal',
    address: 'Block 13-D, Gulshan-e-Iqbal, Karachi',
    lat: 24.9204,
    lng: 67.0921,
    rating: 4.83,
    review_count: 108,
    base_rate_pkr: 1150,
    verified: true,
    reliability_score: 0.95,
    cancellation_rate: 2.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '12:00', '15:00', '18:00'],
  },
  {
    id: 'prov_khi_plum_2',
    name: 'SeaBreeze Sanitary Works',
    service_type: 'Plumber',
    city: 'Karachi',
    area: 'PECHS',
    address: 'Tariq Road, PECHS Block 2, Karachi',
    lat: 24.8719,
    lng: 67.0596,
    rating: 4.68,
    review_count: 74,
    base_rate_pkr: 1050,
    verified: true,
    reliability_score: 0.92,
    cancellation_rate: 3.0,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '14:00', '17:00'],
  },
  {
    id: 'prov_khi_ac_1',
    name: 'Mehran Chill AC Technicians',
    service_type: 'AC Repair',
    city: 'Karachi',
    area: 'DHA Karachi',
    address: 'Badar Commercial, DHA Phase 5, Karachi',
    lat: 24.798,
    lng: 67.049,
    rating: 4.91,
    review_count: 215,
    base_rate_pkr: 1850,
    verified: true,
    reliability_score: 0.98,
    cancellation_rate: 1.2,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
  },
  {
    id: 'prov_khi_ac_2',
    name: 'Nazimabad HVAC & Gas Refill',
    service_type: 'AC Repair',
    city: 'Karachi',
    area: 'North Nazimabad',
    address: 'Block H, North Nazimabad, Karachi',
    lat: 24.94,
    lng: 67.044,
    rating: 4.72,
    review_count: 87,
    base_rate_pkr: 1550,
    verified: true,
    reliability_score: 0.94,
    cancellation_rate: 2.2,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '13:00', '16:00'],
  },

  // Islamabad & Rawalpindi
  {
    id: 'prov_isb_elec_1',
    name: 'Capital ElectroCare Islamabad',
    service_type: 'Electrician',
    city: 'Islamabad',
    area: 'F-7',
    address: 'Jinnah Super Market, F-7 Markaz, Islamabad',
    lat: 33.7215,
    lng: 73.0561,
    rating: 4.93,
    review_count: 154,
    base_rate_pkr: 1350,
    verified: true,
    reliability_score: 0.98,
    cancellation_rate: 1.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
  },
  {
    id: 'prov_isb_elec_2',
    name: 'Margalla Wiring & Breaker Tech',
    service_type: 'Electrician',
    city: 'Islamabad',
    area: 'G-11',
    address: 'G-11 Markaz, Islamabad',
    lat: 33.6682,
    lng: 72.999,
    rating: 4.76,
    review_count: 84,
    base_rate_pkr: 1150,
    verified: true,
    reliability_score: 0.94,
    cancellation_rate: 2.0,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '13:00', '15:00', '17:00'],
  },
  {
    id: 'prov_isb_plum_1',
    name: 'Potohar Plumbing & Geyser Fix',
    service_type: 'Plumber',
    city: 'Islamabad',
    area: 'F-10',
    address: 'F-10 Markaz, Islamabad',
    lat: 33.6914,
    lng: 73.0124,
    rating: 4.87,
    review_count: 118,
    base_rate_pkr: 1200,
    verified: true,
    reliability_score: 0.96,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00'],
  },
  {
    id: 'prov_isb_ac_1',
    name: 'Islamabad Climate Pro HVAC',
    service_type: 'AC Repair',
    city: 'Islamabad',
    area: 'F-6',
    address: 'Super Market, F-6 Markaz, Islamabad',
    lat: 33.7294,
    lng: 73.0753,
    rating: 4.89,
    review_count: 132,
    base_rate_pkr: 1800,
    verified: true,
    reliability_score: 0.97,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '12:00', '15:00', '18:00'],
  },
  {
    id: 'prov_rwp_elec_1',
    name: 'Pindi Rapid Electric Works',
    service_type: 'Electrician',
    city: 'Rawalpindi',
    area: 'Bahria Town Rawalpindi',
    address: 'Phase 7 Civic Center, Bahria Town, Rawalpindi',
    lat: 33.5245,
    lng: 73.0954,
    rating: 4.82,
    review_count: 95,
    base_rate_pkr: 1100,
    verified: true,
    reliability_score: 0.95,
    cancellation_rate: 2.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '17:00'],
  },
  {
    id: 'prov_rwp_plum_1',
    name: 'Saddar Master Plumber',
    service_type: 'Plumber',
    city: 'Rawalpindi',
    area: 'Saddar Rawalpindi',
    address: 'Bank Road, Saddar, Rawalpindi',
    lat: 33.5973,
    lng: 73.0531,
    rating: 4.77,
    review_count: 79,
    base_rate_pkr: 1000,
    verified: true,
    reliability_score: 0.93,
    cancellation_rate: 2.5,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '12:00', '15:00', '18:00'],
  },

  // Faisalabad, Multan, Peshawar
  {
    id: 'prov_fsd_elec_1',
    name: 'Lyallpur Power & Loom Electric',
    service_type: 'Electrician',
    city: 'Faisalabad',
    area: 'Peoples Colony',
    address: 'D-Ground, Peoples Colony No. 1, Faisalabad',
    lat: 31.4106,
    lng: 73.1128,
    rating: 4.85,
    review_count: 89,
    base_rate_pkr: 950,
    verified: true,
    reliability_score: 0.95,
    cancellation_rate: 1.8,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '16:00'],
  },
  {
    id: 'prov_fsd_plum_1',
    name: 'Chenab Sanitary & Plumber Co.',
    service_type: 'Plumber',
    city: 'Faisalabad',
    area: 'Peoples Colony',
    address: 'Susan Road, Madina Town, Faisalabad',
    lat: 31.418,
    lng: 73.12,
    rating: 4.74,
    review_count: 63,
    base_rate_pkr: 900,
    verified: true,
    reliability_score: 0.93,
    cancellation_rate: 2.5,
    max_daily_capacity: 6,
    availability_slots: ['10:00', '13:00', '16:00'],
  },
  {
    id: 'prov_mtn_ac_1',
    name: 'Multan Solar & AC Specialists',
    service_type: 'AC Repair',
    city: 'Multan',
    area: 'Cantt Multan',
    address: 'Abdali Road, Multan Cantt',
    lat: 30.1984,
    lng: 71.448,
    rating: 4.88,
    review_count: 105,
    base_rate_pkr: 1500,
    verified: true,
    reliability_score: 0.96,
    cancellation_rate: 1.5,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '11:00', '14:00', '17:00'],
  },
  {
    id: 'prov_pew_elec_1',
    name: 'Khyber Home Electricians',
    service_type: 'Electrician',
    city: 'Peshawar',
    area: 'Hayatabad',
    address: 'Phase 3 Chowk, Hayatabad, Peshawar',
    lat: 33.9791,
    lng: 71.4472,
    rating: 4.81,
    review_count: 72,
    base_rate_pkr: 1000,
    verified: true,
    reliability_score: 0.94,
    cancellation_rate: 2.0,
    max_daily_capacity: 6,
    availability_slots: ['09:00', '12:00', '15:00', '17:00'],
  },
];

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  lahore: { lat: 31.4697, lng: 74.3461 },
  karachi: { lat: 24.8607, lng: 67.0011 },
  islamabad: { lat: 33.6844, lng: 73.0479 },
  rawalpindi: { lat: 33.5651, lng: 73.0169 },
  faisalabad: { lat: 31.4504, lng: 73.135 },
  multan: { lat: 30.1575, lng: 71.5249 },
  peshawar: { lat: 34.0151, lng: 71.5249 },
  gujranwala: { lat: 32.1877, lng: 74.1945 },
  sialkot: { lat: 32.4945, lng: 74.5229 },
  quetta: { lat: 30.1798, lng: 66.975 },
  hyderabad: { lat: 25.396, lng: 68.3578 },
  bahawalpur: { lat: 29.3956, lng: 71.6836 },
  sargodha: { lat: 32.0836, lng: 72.6711 },
  gujrat: { lat: 32.5731, lng: 74.075 },
  sheikhupura: { lat: 31.7131, lng: 73.9783 },
  'rahim yar khan': { lat: 28.4212, lng: 70.2989 },
  jhang: { lat: 31.2681, lng: 72.3181 },
  kasur: { lat: 31.1156, lng: 74.4467 },
  okara: { lat: 30.8081, lng: 73.4458 },
  chiniot: { lat: 31.72, lng: 72.9789 },
  hafizabad: { lat: 32.0709, lng: 73.688 },
  'mandi bahauddin': { lat: 32.5861, lng: 73.4917 },
  narowal: { lat: 32.102, lng: 74.873 },
  vehari: { lat: 30.0419, lng: 72.3528 },
  sahiwal: { lat: 30.6682, lng: 73.1114 },
  attock: { lat: 33.766, lng: 72.3609 },
  chakwal: { lat: 32.9328, lng: 72.863 },
  khushab: { lat: 32.2967, lng: 72.3525 },
  pakpattan: { lat: 30.3431, lng: 73.3894 },
  khanewal: { lat: 30.3017, lng: 71.9321 },
  layyah: { lat: 30.9613, lng: 70.939 },
  lodhran: { lat: 29.5339, lng: 71.6324 },
  muzaffargarh: { lat: 30.0703, lng: 71.1933 },
  rajanpur: { lat: 29.1035, lng: 70.325 },
  bhakkar: { lat: 31.6253, lng: 71.0657 },
  mianwali: { lat: 32.5839, lng: 71.537 },
  'toba tek singh': { lat: 30.9713, lng: 72.4827 },
  'dera ghazi khan': { lat: 30.0561, lng: 70.6348 },
  bahawalnagar: { lat: 29.9987, lng: 73.2536 },
  jhelum: { lat: 32.9425, lng: 73.7257 },
  'wah cantt': { lat: 33.7715, lng: 72.7511 },
  taxila: { lat: 33.7463, lng: 72.8397 },
  murree: { lat: 33.907, lng: 73.3943 },
  bhera: { lat: 32.4832, lng: 72.9086 },
  sukkur: { lat: 27.7052, lng: 68.8574 },
  larkana: { lat: 27.559, lng: 68.212 },
  nawabshah: { lat: 26.2442, lng: 68.41 },
  mirpurkhas: { lat: 25.5276, lng: 69.0159 },
  jacobabad: { lat: 28.281, lng: 68.4388 },
  dadu: { lat: 26.7303, lng: 67.7769 },
  thatta: { lat: 24.7461, lng: 67.9243 },
  badin: { lat: 24.6558, lng: 68.8383 },
  mardan: { lat: 34.1986, lng: 72.0404 },
  mingora: { lat: 34.7717, lng: 72.36 },
  abbottabad: { lat: 34.1688, lng: 73.2215 },
  mansehra: { lat: 34.3333, lng: 73.2 },
  kohat: { lat: 33.5889, lng: 71.4429 },
  bannu: { lat: 32.9889, lng: 70.6056 },
  'dera ismail khan': { lat: 31.832, lng: 70.9017 },
  swabi: { lat: 34.1202, lng: 72.4698 },
  nowshera: { lat: 34.0153, lng: 71.9747 },
  charsadda: { lat: 34.1482, lng: 71.7406 },
  haripur: { lat: 33.9946, lng: 72.9106 },
  turbat: { lat: 26.0023, lng: 63.044 },
  khuzdar: { lat: 27.812, lng: 66.6106 },
  gwadar: { lat: 25.1216, lng: 62.3254 },
  hub: { lat: 25.0255, lng: 66.8902 },
  chaman: { lat: 30.921, lng: 66.4597 },
  zhob: { lat: 31.3417, lng: 69.4486 },
  muzaffarabad: { lat: 34.37, lng: 73.4711 },
  'mirpur ajk': { lat: 33.1478, lng: 73.7518 },
  kotli: { lat: 33.5184, lng: 73.9022 },
  rawalakot: { lat: 33.8578, lng: 73.7604 },
  gilgit: { lat: 35.9208, lng: 74.3089 },
  skardu: { lat: 35.2971, lng: 75.6333 },
  hunza: { lat: 36.3167, lng: 74.65 },
};

function normalizeKey(str: string): string {
  return (str || '').toLowerCase().replace(/[_-]+/g, ' ').trim();
}

export function getBaseRateForService(serviceType: string): number {
  const target = normalizeKey(serviceType);
  for (const [k, v] of Object.entries(SERVICE_BASE_RATES)) {
    if (normalizeKey(k) === target) return v;
  }
  return 1200;
}

function formatServiceTitle(serviceType: string): string {
  return (serviceType || 'Home Service')
    .split(/\s+/)
    .map((w) => (w.toLowerCase() === 'ac' || w.toLowerCase() === 'tv' || w.toLowerCase() === 'cctv' ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ');
}

const SERVICE_CAPABILITY_MATRIX: Record<
  string,
  {
    basicTools: string[];
    advancedTools: string[];
    certs: string[];
    specs: string[];
  }
> = {
  'ac repair': {
    basicTools: ['AC Service Pump', 'Fin Comb', 'Basic Gauge'],
    advancedTools: ['Manifold Gauge Set', 'Vacuum Pump', 'Digital Leak Detector', 'Refrigerant Recovery Unit'],
    certs: ['HVAC Certified Technician', 'Inverter AC Specialist'],
    specs: ['Split & Inverter AC', 'Compressor & Gas Refill', 'PCB Diagnostics'],
  },
  electrician: {
    basicTools: ['Voltage Tester', 'Insulated Pliers', 'Screwdriver Kit'],
    advancedTools: ['Digital Multimeter', 'Clamp Meter', 'Megger Insulation Tester', 'Thermal Breaker Scanner'],
    certs: ['PEC Licensed Electrician', 'WAPDA Safety Certified'],
    specs: ['3-Phase Wiring', 'UPS & Inverter Setup', 'Short-Circuit Diagnostics'],
  },
  plumber: {
    basicTools: ['Pipe Wrench', 'Plunger', 'Teflon & Seal Kit'],
    advancedTools: ['Hydro-Jetting Machine', 'PPR Fusion Welder', 'Acoustic Leak Detector', 'Pressure Test Pump'],
    certs: ['Licensed Master Plumber', 'PPR & Concealed Piping Certified'],
    specs: ['Concealed Leak Repair', 'Motor & Boring Setup', 'PPR/UPVC Piping'],
  },
  carpenter: {
    basicTools: ['Hand Saw', 'Hammer & Chisel Set', 'Measuring Laser'],
    advancedTools: ['Cordless Router', 'Orbital Sander', 'Miter Saw', 'Concealed Hinge Jig'],
    certs: ['Master Woodworker Guild', 'Modular Kitchen Specialist'],
    specs: ['Custom Cabinetry', 'Door Alignment', 'Furniture Restoration'],
  },
  'solar installation': {
    basicTools: ['DC Crimping Kit', 'Mounting Drill Set'],
    advancedTools: ['Solar IV Curve Tracer', 'DC Clamp Meter', 'Torque Wrench', 'Net-Metering Analyzer'],
    certs: ['AEDB Certified Solar Installer', 'PEC Solar Safety Certified'],
    specs: ['Hybrid & On-Grid Systems', 'Lithium Battery BMS', 'Net Metering'],
  },
};

export function getCapabilitiesForProvider(
  serviceType: string,
  tier: 'senior' | 'mid' | 'standard'
): {
  tools: string[];
  certifications: string[];
  experience_years: number;
  specializations: string[];
  last_review_days_ago: number;
} {
  const key = normalizeKey(serviceType);
  const entry = SERVICE_CAPABILITY_MATRIX[key] || {
    basicTools: ['Standard Service Kit', 'Diagnostic Meter'],
    advancedTools: ['Pro Diagnostic Kit', 'Precision Calibration Tool'],
    certs: ['GharFix Trade Certified', 'Safety & Quality Verified'],
    specs: [`General ${formatServiceTitle(serviceType)}`, 'Preventive Maintenance'],
  };

  if (tier === 'senior') {
    return {
      tools: [...entry.basicTools, ...entry.advancedTools],
      certifications: entry.certs,
      experience_years: 8,
      specializations: entry.specs,
      last_review_days_ago: 3,
    };
  }
  if (tier === 'mid') {
    return {
      tools: [...entry.basicTools, entry.advancedTools.slice(0, 2)].flat(),
      certifications: entry.certs.slice(0, 1),
      experience_years: 4,
      specializations: entry.specs.slice(0, 2),
      last_review_days_ago: 12,
    };
  }
  return {
    tools: entry.basicTools,
    certifications: [],
    experience_years: 2,
    specializations: entry.specs.slice(0, 1),
    last_review_days_ago: 28,
  };
}

export function getComplexityRequirements(
  serviceType: string,
  complexity: 'basic' | 'intermediate' | 'complex'
): {
  requiredTools: string[];
  preferredCertifications: string[];
  minExperienceYears: number;
} {
  const key = normalizeKey(serviceType);
  const entry = SERVICE_CAPABILITY_MATRIX[key] || {
    basicTools: ['Standard Service Kit'],
    advancedTools: ['Pro Diagnostic Kit', 'Precision Calibration Tool'],
    certs: ['GharFix Trade Certified'],
    specs: [],
  };

  if (complexity === 'complex') {
    return {
      requiredTools: entry.advancedTools.slice(0, 3),
      preferredCertifications: entry.certs,
      minExperienceYears: 5,
    };
  }
  if (complexity === 'intermediate') {
    return {
      requiredTools: [...entry.basicTools.slice(0, 1), ...entry.advancedTools.slice(0, 1)],
      preferredCertifications: entry.certs.slice(0, 1),
      minExperienceYears: 3,
    };
  }
  return {
    requiredTools: entry.basicTools.slice(0, 1),
    preferredCertifications: [],
    minExperienceYears: 1,
  };
}

/**
 * Generates regional fallback providers for ANY Pakistani city, town, or village
 * if the exact service+city combination does not yet have dedicated rows in the database.
 */
export function buildRegionalFallbackProviders(
  serviceType: string,
  city: string,
  area: string
): ProviderRecord[] {
  const cleanCity = (city || 'Lahore').replace(/_/g, ' ').trim();
  const cleanArea = (area || cleanCity).replace(/_/g, ' ').trim();
  const svcTitle = formatServiceTitle(serviceType);
  const coords = CITY_COORDS[normalizeKey(cleanCity)] || { lat: 31.5204, lng: 74.3587 };
  const baseRate = getBaseRateForService(serviceType);
  const slug = normalizeKey(cleanCity).replace(/[^a-z0-9]+/g, '_').slice(0, 6) || 'pk';
  const svcSlug = normalizeKey(serviceType).replace(/[^a-z0-9]+/g, '_').slice(0, 6) || 'svc';

  return [
    {
      id: `prov_${slug}_${svcSlug}_1`,
      name: `${cleanArea} Verified ${svcTitle} Pro`,
      service_type: svcTitle,
      city: cleanCity,
      area: cleanArea,
      address: `Main Bazar / Commercial Area, ${cleanArea}, ${cleanCity}`,
      lat: coords.lat + 0.004,
      lng: coords.lng + 0.005,
      rating: 4.88,
      review_count: 96,
      base_rate_pkr: baseRate,
      verified: true,
      reliability_score: 0.96,
      cancellation_rate: 1.5,
      max_daily_capacity: 6,
      availability_slots: ['09:00', '11:00', '14:00', '16:00', '18:00'],
      ...getCapabilitiesForProvider(svcTitle, 'senior'),
    },
    {
      id: `prov_${slug}_${svcSlug}_2`,
      name: `${cleanCity} Master ${svcTitle} Hub`,
      service_type: svcTitle,
      city: cleanCity,
      area: cleanArea,
      address: `Central Market, ${cleanArea}, ${cleanCity}`,
      lat: coords.lat - 0.012,
      lng: coords.lng + 0.014,
      rating: 4.74,
      review_count: 68,
      base_rate_pkr: Math.max(700, baseRate - 150),
      verified: true,
      reliability_score: 0.93,
      cancellation_rate: 2.5,
      max_daily_capacity: 6,
      availability_slots: ['10:00', '12:00', '15:00', '17:00'],
      ...getCapabilitiesForProvider(svcTitle, 'mid'),
    },
    {
      id: `prov_${slug}_${svcSlug}_3`,
      name: `Ustad Rapid ${svcTitle} Care`,
      service_type: svcTitle,
      city: cleanCity,
      area: cleanArea,
      address: `City Link Road, ${cleanCity}`,
      lat: coords.lat + 0.02,
      lng: coords.lng - 0.018,
      rating: 4.61,
      review_count: 45,
      base_rate_pkr: Math.max(650, baseRate - 250),
      verified: true,
      reliability_score: 0.9,
      cancellation_rate: 3.5,
      max_daily_capacity: 5,
      availability_slots: ['11:00', '14:00', '18:00'],
      ...getCapabilitiesForProvider(svcTitle, 'standard'),
    },
  ];
}

// ─── Coordinates for free distance calculation ───────────────────────────────
// Approximate centre points. Distance = straight-line (haversine) km x road factor.

export const AREA_COORDS: Record<string, [number, number]> = {
  // Lahore
  'Johar Town': [31.4697, 74.2728], 'Model Town': [31.4805, 74.3239], 'DHA Lahore': [31.4697, 74.4078],
  'Bahria Town Lahore': [31.3676, 74.1856], 'Gulshan-e-Ravi': [31.5471, 74.2836], 'Iqbal Town': [31.5106, 74.2867],
  'Faisal Town': [31.4783, 74.3045], 'Wapda Town': [31.4317, 74.2647], Township: [31.4512, 74.3089],
  'Cantt Lahore': [31.5167, 74.3833], 'Allama Iqbal Town': [31.5106, 74.2867], 'Askari Lahore': [31.5137, 74.3862],
  'Thokar Niaz Baig': [31.4719, 74.2422], 'Mall Road Lahore': [31.5627, 74.3196], Anarkali: [31.5686, 74.3112],
  'Saddar Lahore': [31.5333, 74.3833], Gulberg: [31.5204, 74.3487], 'Cavalry Ground': [31.4996, 74.3653],
  'Garden Town': [31.5011, 74.3213], Shadman: [31.5395, 74.3302],
  // Karachi
  Clifton: [24.8138, 67.0299], 'DHA Karachi': [24.7937, 67.0657], 'Bahria Town Karachi': [25.0101, 67.3145],
  PECHS: [24.8719, 67.0626], 'Gulshan-e-Iqbal': [24.9204, 67.0932], 'North Nazimabad': [24.94, 67.0347],
  Nazimabad: [24.9137, 67.0322], Korangi: [24.8305, 67.1314], Landhi: [24.849, 67.2096], Malir: [24.8944, 67.2097],
  'Saddar Karachi': [24.8556, 67.0275], 'Orangi Town': [24.9502, 66.9971], Liaquatabad: [24.9036, 67.0426],
  'Federal B Area': [24.9333, 67.0761], 'Surjani Town': [25.0322, 67.0597], 'Scheme 33': [24.9536, 67.1342],
  'Gulistan-e-Jauhar': [24.9131, 67.1327],
  // Islamabad
  'F-6': [33.7294, 73.0758], 'F-7': [33.7215, 73.0533], 'F-8': [33.7105, 73.0371], 'F-10': [33.6948, 73.0128],
  'F-11': [33.6847, 72.9864], 'G-9': [33.6914, 73.0283], 'G-10': [33.6782, 73.0136], 'G-11': [33.6682, 72.9970],
  'G-13': [33.6452, 72.9667], 'G-14': [33.6312, 72.9520], 'E-7': [33.7317, 73.0436], 'I-8': [33.6680, 73.0773],
  'I-10': [33.6505, 73.0400], 'Blue Area': [33.7104, 73.0581], 'Bahria Town Islamabad': [33.5340, 73.1203],
  'DHA Islamabad': [33.5300, 73.1500], 'Bani Gala': [33.7135, 73.1586], PWD: [33.5727, 73.1450],
  'Soan Garden': [33.5810, 73.1360], 'Bhara Kahu': [33.7380, 73.1800], Tarnol: [33.6510, 72.9030],
  'Chak Shahzad': [33.6560, 73.1520], 'Ghauri Town': [33.6290, 73.1170],
  // Rawalpindi
  'Saddar Rawalpindi': [33.5973, 73.0479], 'Cantt Rawalpindi': [33.5900, 73.0550],
  'Bahria Town Rawalpindi': [33.5245, 73.0937], 'DHA Rawalpindi': [33.5280, 73.1300],
  'Satellite Town': [33.6290, 73.0670], 'Chakri Road': [33.5880, 72.9900], 'Adiala Road': [33.5470, 73.0310],
  Rawat: [33.4950, 73.1960],
  // Others
  'Peoples Colony': [31.4106, 73.1101], 'Ghulam Muhammad Abad': [31.4440, 73.0570], 'Jinnah Colony': [31.4180, 73.0820],
  'Susan Road': [31.4080, 73.1080], 'Satiana Road': [31.3920, 73.0960],
  'Cantt Multan': [30.1900, 71.4400], 'Shah Rukn-e-Alam': [30.1750, 71.4900], 'Gulgasht Colony': [30.2120, 71.4870],
  'DHA Multan': [30.2600, 71.5300],
  'Model Town Gujranwala': [32.1600, 74.1900], 'Peoples Colony Gujranwala': [32.1700, 74.1700],
  Hayatabad: [33.9930, 71.4400], 'University Town': [34.0050, 71.4900], 'Cantt Peshawar': [34.0050, 71.5500],
  'Saddar Peshawar': [34.0010, 71.5420],
  'Satellite Town Quetta': [30.2000, 67.0100], 'Cantt Quetta': [30.2100, 66.9900], 'Jinnah Town': [30.2200, 67.0000],
  Latifabad: [25.3700, 68.3900], Qasimabad: [25.4000, 68.3300],
};

/** Customer's approximate location from their area, or their city centre. */
export function getCustomerCoords(city: string, area: string): [number, number] | null {
  if (area && AREA_COORDS[area]) return AREA_COORDS[area];
  const c = CITY_COORDS[(city || '').toLowerCase().replace(/_/g, ' ').trim()];
  return c ? [c.lat, c.lng] : null;
}

/** Road distance estimate in km: straight-line distance x 1.3 for city roads. */
export function roadDistanceKm(a: [number, number], b: [number, number]): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  const straight = 2 * R * Math.asin(Math.sqrt(h));
  return Number((straight * 1.3).toFixed(1));
}

/** Travel time in minutes at ~25 km/h average city speed, plus 8 minutes to get going. */
export function travelMinutes(km: number): number {
  return Math.max(10, Math.round((km / 25) * 60 + 8));
}
