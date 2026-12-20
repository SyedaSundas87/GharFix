import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractIntent } from '../src/lib/intent.ts';

type Expect = {
  services?: string[];       // exact set of services
  city?: string | null;      // null = no city found
  area?: string | null;      // null = no area found
  budget?: number | null;
  dateLabel?: string | null;
  slot?: string | null;
  confirm?: boolean;         // needsConfirmation
  urgency?: 'high' | 'normal';
};

const NO_CITY = '[Specify City]';
const NO_AREA = '[Specify Area]';

const cases: Array<[string, Expect]> = [
  // Brief examples
  ['Mujhe kal morning main AC service chahiye', { services: ['AC repair'], city: null, area: null, dateLabel: 'Tomorrow', slot: '10:00', confirm: true }],
  ['Mujhe kal subah G-13 mein AC technician chahiye, budget zyada nahi', { services: ['AC repair'], city: 'Islamabad', area: 'G-13', dateLabel: 'Tomorrow', confirm: false }],
  ['bijli wala chahiye', { services: ['electrician'], city: null, confirm: true }],
  ['plumbr chahiye pani leak ho raha hai Johar Town Lahore', { services: ['plumber'], city: 'Lahore', area: 'Johar Town' }],
  ['Need electrician in DHA Lahore, 3000 budget', { services: ['electrician'], city: 'Lahore', area: 'DHA Lahore', budget: 3000 }],
  ['kuch kaam hai ghar pe', { services: [], city: null, confirm: true }],
  // English
  ['I need a plumber in Clifton Karachi tomorrow at 5pm', { services: ['plumber'], city: 'Karachi', area: 'Clifton', dateLabel: 'Tomorrow', slot: '17:00' }],
  ['AC not cooling, F-7 Islamabad, urgent', { services: ['AC repair'], city: 'Islamabad', area: 'F-7', urgency: 'high' }],
  ['Looking for a carpenter in Model Town Lahore under 2500', { services: ['carpenter'], city: 'Lahore', area: 'Model Town', budget: 2500 }],
  ['electrician needed in Gulshan-e-Iqbal Karachi today evening', { services: ['electrician'], city: 'Karachi', area: 'Gulshan-e-Iqbal', dateLabel: 'Today', slot: '18:00' }],
  ['Painter for my house in Bahria Town Islamabad', { services: ['painter'], city: 'Islamabad', area: 'Bahria Town Islamabad' }],
  // Roman Urdu
  ['G-13 mein plumber chahiye', { services: ['plumber'], city: 'Islamabad', area: 'G-13' }],
  ['Johar Town mein AC kharab hai, kal shaam ko aa jayen', { services: ['AC repair'], city: 'Lahore', area: 'Johar Town', dateLabel: 'Tomorrow', slot: '18:00' }],
  ['AC bilkul kaam nahi kar raha DHA Karachi', { services: ['AC repair'], city: 'Karachi', area: 'DHA Karachi', urgency: 'high' }],
  ['Clifton mein electrician chahiye 2000 tak', { services: ['electrician'], city: 'Karachi', area: 'Clifton', budget: 2000 }],
  ['parso subah F-10 mein carpenter bhej dein', { services: ['carpenter'], city: 'Islamabad', area: 'F-10', dateLabel: 'Day After Tomorrow', slot: '10:00' }],
  ['sasta plumber chahiye Lahore mein', { services: ['plumber'], city: 'Lahore' }],
  ['Rawalpindi mein bijli ka masla hai', { services: ['electrician'], city: 'Rawalpindi' }],
  ['Multan mein AC ki service karwani hai', { services: ['AC repair'], city: 'Multan' }],
  ['wah cantt mein AC repair chahiye', { services: ['AC repair'], city: 'Wah Cantt' }],
  // Urdu script
  ['مجھے لاہور میں پلمبر چاہیے', { services: ['plumber'], city: 'Lahore' }],
  ['کراچی کلفٹن میں اے سی خراب ہے', { services: ['AC repair'], city: 'Karachi', area: 'Clifton' }],
  ['کل صبح اسلام آباد میں الیکٹریشن چاہیے', { services: ['electrician'], city: 'Islamabad', dateLabel: 'Tomorrow', slot: '10:00' }],
  // Misspellings
  ['electrishun in lahor', { services: ['electrician'], city: 'Lahore', confirm: true }],
  ['plummer needed in karachi', { services: ['plumber'], city: 'Karachi', confirm: true }],
  // Multi-service (real)
  ['plumber aur electrician dono chahiye Model Town Lahore', { services: ['plumber', 'electrician'], city: 'Lahore', area: 'Model Town' }],
  // Should NOT invent second service or fake city
  ['plumber chahiye, pani leak, budget 3000, Lahore', { services: ['plumber'], city: 'Lahore', budget: 3000 }],
  ['Mujhe Kal Morning plumber chahiye', { services: ['plumber'], city: null, dateLabel: 'Tomorrow', confirm: true }],
  ['Main AC theek karwana hai', { services: ['AC repair'], city: null, confirm: true }],
  ['Hala mein plumber chahiye', { services: ['plumber'], city: 'Hala' }],
];

for (const [input, exp] of cases) {
  test(input, () => {
    const r = extractIntent(input);
    const services = r.serviceTypes.filter((s: string) => !s.startsWith('['));
    if (exp.services) assert.deepEqual([...services].sort(), [...exp.services].sort(), 'services');
    if (exp.city !== undefined) assert.equal(r.city === NO_CITY ? null : r.city, exp.city, 'city');
    if (exp.area !== undefined) assert.equal(r.area === NO_AREA ? null : r.area, exp.area, 'area');
    if (exp.budget !== undefined) assert.equal(r.budgetLimitPkr, exp.budget, 'budget');
    if (exp.dateLabel !== undefined) assert.equal(r.preferredDateLabel, exp.dateLabel, 'date');
    if (exp.slot !== undefined) assert.equal(r.preferredSlot, exp.slot, 'slot');
    if (exp.confirm !== undefined) assert.equal(r.needsConfirmation, exp.confirm, 'needsConfirmation');
    if (exp.urgency !== undefined) assert.equal(r.urgency, exp.urgency, 'urgency');
  });
}

import { detectComplexity } from '../api/_lib/workflows.ts';
const complexityCases: Array<[string, string]> = [
  ['AC bilkul kaam nahi kar raha', 'complex'],
  ['AC bilkul band ho gaya hai', 'complex'],
  ['fan kaam nahi kar raha', 'intermediate'],
  ['geyser kharab hai', 'intermediate'],
  ['naya fan lagwana hai', 'complex'],
  ['short circuit ho gaya', 'complex'],
  ['AC service chahiye', 'intermediate'],
  ['ghar ki safai karwani hai', 'basic'],
];
for (const [input, expected] of complexityCases) {
  test(`complexity: ${input}`, () => assert.equal(detectComplexity(input), expected));
}
