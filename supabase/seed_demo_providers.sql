-- Demo providers: 2 per city and service (11 cities x 12 services), skipping pairs that already have 2.
update providers set service_type='Deep Cleaning' where service_type='Cleaner';
with areas(area, city, lat, lng) as (values ('Johar Town','Lahore',31.4697,74.2728),('Model Town','Lahore',31.4805,74.3239),('DHA Lahore','Lahore',31.4697,74.4078),('Bahria Town Lahore','Lahore',31.3676,74.1856),('Gulshan-e-Ravi','Lahore',31.5471,74.2836),('Iqbal Town','Lahore',31.5106,74.2867),('Faisal Town','Lahore',31.4783,74.3045),('Wapda Town','Lahore',31.4317,74.2647),('Township','Lahore',31.4512,74.3089),('Cantt Lahore','Lahore',31.5167,74.3833),('Allama Iqbal Town','Lahore',31.5106,74.2867),('Askari Lahore','Lahore',31.5137,74.3862),('Thokar Niaz Baig','Lahore',31.4719,74.2422),('Mall Road Lahore','Lahore',31.5627,74.3196),('Anarkali','Lahore',31.5686,74.3112),('Saddar Lahore','Lahore',31.5333,74.3833),('Gulberg','Lahore',31.5204,74.3487),('Cavalry Ground','Lahore',31.4996,74.3653),('Garden Town','Lahore',31.5011,74.3213),('Shadman','Lahore',31.5395,74.3302),('Clifton','Karachi',24.8138,67.0299),('DHA Karachi','Karachi',24.7937,67.0657),('Bahria Town Karachi','Karachi',25.0101,67.3145),('PECHS','Karachi',24.8719,67.0626),('Gulshan-e-Iqbal','Karachi',24.9204,67.0932),('North Nazimabad','Karachi',24.94,67.0347),('Nazimabad','Karachi',24.9137,67.0322),('Korangi','Karachi',24.8305,67.1314),('Landhi','Karachi',24.849,67.2096),('Malir','Karachi',24.8944,67.2097),('Saddar Karachi','Karachi',24.8556,67.0275),('Orangi Town','Karachi',24.9502,66.9971),('Liaquatabad','Karachi',24.9036,67.0426),('Federal B Area','Karachi',24.9333,67.0761),('Surjani Town','Karachi',25.0322,67.0597),('Scheme 33','Karachi',24.9536,67.1342),('Gulistan-e-Jauhar','Karachi',24.9131,67.1327),('F-6','Islamabad',33.7294,73.0758),('F-7','Islamabad',33.7215,73.0533),('F-8','Islamabad',33.7105,73.0371),('F-10','Islamabad',33.6948,73.0128),('F-11','Islamabad',33.6847,72.9864),('G-9','Islamabad',33.6914,73.0283),('G-10','Islamabad',33.6782,73.0136),('G-11','Islamabad',33.6682,72.997),('G-13','Islamabad',33.6452,72.9667),('G-14','Islamabad',33.6312,72.952),('E-7','Islamabad',33.7317,73.0436),('I-8','Islamabad',33.668,73.0773),('I-10','Islamabad',33.6505,73.04),('Blue Area','Islamabad',33.7104,73.0581),('Bahria Town Islamabad','Islamabad',33.534,73.1203),('DHA Islamabad','Islamabad',33.53,73.15),('Bani Gala','Islamabad',33.7135,73.1586),('PWD','Islamabad',33.5727,73.145),('Soan Garden','Islamabad',33.581,73.136),('Bhara Kahu','Islamabad',33.738,73.18),('Tarnol','Islamabad',33.651,72.903),('Chak Shahzad','Islamabad',33.656,73.152),('Ghauri Town','Islamabad',33.629,73.117),('Saddar Rawalpindi','Rawalpindi',33.5973,73.0479),('Cantt Rawalpindi','Rawalpindi',33.59,73.055),('Bahria Town Rawalpindi','Rawalpindi',33.5245,73.0937),('DHA Rawalpindi','Rawalpindi',33.528,73.13),('Satellite Town','Rawalpindi',33.629,73.067),('Chakri Road','Rawalpindi',33.588,72.99),('Adiala Road','Rawalpindi',33.547,73.031),('Rawat','Rawalpindi',33.495,73.196),('Peoples Colony','Faisalabad',31.4106,73.1101),('Ghulam Muhammad Abad','Faisalabad',31.444,73.057),('Jinnah Colony','Faisalabad',31.418,73.082),('Susan Road','Faisalabad',31.408,73.108),('Satiana Road','Faisalabad',31.392,73.096),('Cantt Multan','Multan',30.19,71.44),('Shah Rukn-e-Alam','Multan',30.175,71.49),('Gulgasht Colony','Multan',30.212,71.487),('DHA Multan','Multan',30.26,71.53),('Model Town Gujranwala','Gujranwala',32.16,74.19),('Peoples Colony Gujranwala','Gujranwala',32.17,74.17),('Hayatabad','Peshawar',33.993,71.44),('University Town','Peshawar',34.005,71.49),('Cantt Peshawar','Peshawar',34.005,71.55),('Saddar Peshawar','Peshawar',34.001,71.542),('Satellite Town Quetta','Quetta',30.2,67.01),('Cantt Quetta','Quetta',30.21,66.99),('Jinnah Town','Quetta',30.22,67),('Latifabad','Hyderabad',25.37,68.39),('Qasimabad','Hyderabad',25.4,68.33),('Sialkot','Sialkot',32.4945,74.5229)),
svc(service_type, base, words, cert) as (values
 ('AC Repair',1500,array['Cooling Solutions','AC Care','HVAC Services','Air Conditioning Works'],'HVAC Certified Technician'),
 ('Plumber',1100,array['Plumbing Services','Sanitary Works','Pipe & Fitting','Plumbing Experts'],'Certified Plumber (TEVTA)'),
 ('Electrician',1100,array['Electric Works','Wiring Services','Bijli Experts','Electrical Solutions'],'Licensed Electrician (TEVTA)'),
 ('Carpenter',1300,array['Wood Works','Furniture Repair','Carpentry Services'],'Master Woodworker Guild'),
 ('Painter',1500,array['Paint Services','Colour Works','Painting Experts'],'Certified Painter'),
 ('Deep Cleaning',2500,array['Cleaning Services','Home Cleaners','Safai Experts'],'Professional Cleaning Certified'),
 ('Fridge Repair',1300,array['Refrigeration Services','Fridge Care','Cooling Repair'],'Refrigeration Technician'),
 ('Washing Machine Repair',1200,array['Appliance Repair','Washing Machine Care'],'Appliance Technician'),
 ('Geyser Repair',1100,array['Geyser Services','Gas Appliance Repair'],'Gas Appliance Certified'),
 ('Generator Mechanic',1600,array['Generator Services','Genset Repair'],'Generator Technician'),
 ('CCTV Installation',2500,array['Security Systems','CCTV Solutions'],'CCTV Installer Certified'),
 ('Pest Control',2500,array['Pest Control Services','Fumigation Experts'],'Licensed Pest Controller')),
names(n) as (select array['Ustad Akram','Bilal','Hamza','Imran','Rashid','Naveed','Shahid','Kashif','Faisal','Arif','Zubair','Tariq','Sajid','Waqas','Adnan','Usman','Rizwan','Nadeem','Al-Madina','Al-Noor','City','Star','Royal','Trusted','Smart','Galaxy','Prime','Hi-Tech']),
cities as (select distinct city from areas),
slots(all_slots) as (select array['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00']),
pairs as (
  select c.city, s.*, k, coalesce((select count(*) from providers p where p.city=c.city and lower(p.service_type)=lower(s.service_type)),0) have
  from cities c cross join svc s cross join generate_series(1,2) k),
todo as (select *, abs(hashtext(city||service_type||k)) h from pairs where k > have),
placed as (
  select t.*, a.area, a.lat, a.lng from todo t
  cross join lateral (select * from areas a where a.city=t.city order by abs(hashtext(a.area||t.h::text)) limit 1) a)
insert into providers (id,name,service_type,city,area,address,lat,lng,rating,review_count,base_rate_pkr,verified,reliability_score,cancellation_rate,max_daily_capacity,availability_slots,certifications,experience_years,last_review_days_ago)
select
  'prov_'||lower(regexp_replace(city,'\W','','g'))||'_'||lower(regexp_replace(service_type,'\W','','g'))||'_'||k,
  (select n[1+h%array_length(n,1)] from names)||' '||words[1+(h/7)%array_length(words,1)],
  service_type, city, area, area||', '||city,
  round((lat+((h%100)-50)/10000.0)::numeric,4), round((lng+(((h/100)%100)-50)/10000.0)::numeric,4),
  round((4.3+(h%66)/100.0)::numeric,2), 20+h%160,
  (round(base*(0.85+(h%36)/100.0)/50)*50)::int, true,
  round((0.88+(h%11)/100.0)::numeric,2), round((1+(h%40)/10.0)::numeric,1), 6,
  (select to_jsonb(array(select x from unnest(all_slots) with ordinality u(x,i) where (h>>i::int)%2=0 or i in (3,6,9) order by x)) from slots),
  jsonb_build_array(cert), 3+h%12, 1+h%25
from placed
on conflict (id) do nothing;
