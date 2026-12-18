import {
  Plug, Wrench, Wind, Hammer, Paintbrush, GraduationCap, Sparkles, Zap,
  Home, ChefHat, Shirt, Droplets, Trees, Car, Shield,
  Refrigerator, WashingMachine, Microwave, Flame, Tv, Disc,
  Bike, CircleDot, Truck, Heart, Activity, Stethoscope, UserCheck, TestTube,
  Camera, Wifi, Smartphone, Laptop, Sun,
  BrickWall, Grid3x3, Wrench as WeldIcon, Layers, CloudRain, Palette, Bug,
  type LucideIcon,
} from 'lucide-react';

export interface ServiceCatalogItem {
  id: string;
  label: string;
  urdu: string;
  category: string;
  icon: LucideIcon;
  color: string;
  featured?: boolean;
}

export const SERVICE_CATALOG: ServiceCatalogItem[] = [
  // Core & Skilled Trades (8)
  { id: 'electrician', label: 'Electrician', urdu: 'الیکٹریشن', category: 'Core & Skilled Trades', icon: Plug, color: 'bg-primary/10 text-primary', featured: true },
  { id: 'plumber', label: 'Plumber', urdu: 'پلمبر', category: 'Core & Skilled Trades', icon: Wrench, color: 'bg-secondary/10 text-secondary', featured: true },
  { id: 'AC repair', label: 'AC Repair', urdu: 'اے سی مرمت', category: 'Core & Skilled Trades', icon: Wind, color: 'bg-tertiary-container/10 text-tertiary', featured: true },
  { id: 'carpenter', label: 'Carpenter', urdu: 'بڑھئی', category: 'Core & Skilled Trades', icon: Hammer, color: 'bg-primary/10 text-primary', featured: true },
  { id: 'painter', label: 'Painter', urdu: 'پینٹر', category: 'Core & Skilled Trades', icon: Paintbrush, color: 'bg-secondary/10 text-secondary', featured: true },
  { id: 'tutor', label: 'Tutor', urdu: 'استاد / ٹیوشن', category: 'Core & Skilled Trades', icon: GraduationCap, color: 'bg-primary/10 text-primary' },
  { id: 'beautician', label: 'Beautician', urdu: 'بیوٹیشن', category: 'Core & Skilled Trades', icon: Sparkles, color: 'bg-secondary/10 text-secondary' },
  { id: 'generator mechanic', label: 'Generator Mechanic', urdu: 'جنریٹر مستری', category: 'Core & Skilled Trades', icon: Zap, color: 'bg-tertiary-container/10 text-tertiary' },

  // Home & Domestic Services (8)
  { id: 'maid', label: 'Maid', urdu: 'ماسی / گھریلو مدد', category: 'Home & Domestic', icon: Home, color: 'bg-primary/10 text-primary' },
  { id: 'cook', label: 'Cook', urdu: 'باورچی', category: 'Home & Domestic', icon: ChefHat, color: 'bg-secondary/10 text-secondary', featured: true },
  { id: 'laundry', label: 'Laundry', urdu: 'لانڈری / استری', category: 'Home & Domestic', icon: Shirt, color: 'bg-primary/10 text-primary' },
  { id: 'deep cleaning', label: 'Deep Cleaning', urdu: 'گھر کی صفائی', category: 'Home & Domestic', icon: Sparkles, color: 'bg-secondary/10 text-secondary' },
  { id: 'water tank cleaning', label: 'Water Tank Cleaning', urdu: 'ٹینکی صفائی', category: 'Home & Domestic', icon: Droplets, color: 'bg-tertiary-container/10 text-tertiary' },
  { id: 'gardener', label: 'Gardener', urdu: 'مالی', category: 'Home & Domestic', icon: Trees, color: 'bg-secondary/10 text-secondary' },
  { id: 'driver', label: 'Driver', urdu: 'ڈرائیور', category: 'Home & Domestic', icon: Car, color: 'bg-on-surface-variant/10 text-on-surface-variant' },
  { id: 'security guard', label: 'Security Guard', urdu: 'سیکیورٹی گارڈ', category: 'Home & Domestic', icon: Shield, color: 'bg-primary/10 text-primary' },

  // Appliance Repair (9)
  { id: 'fridge repair', label: 'Fridge Repair', urdu: 'فریج مرمت', category: 'Appliance Repair', icon: Refrigerator, color: 'bg-tertiary-container/10 text-tertiary', featured: true },
  { id: 'washing machine repair', label: 'Washing Machine Repair', urdu: 'واشنگ مشین مرمت', category: 'Appliance Repair', icon: WashingMachine, color: 'bg-primary/10 text-primary' },
  { id: 'microwave repair', label: 'Microwave Repair', urdu: 'مائیکرو ویو مرمت', category: 'Appliance Repair', icon: Microwave, color: 'bg-secondary/10 text-secondary' },
  { id: 'oven repair', label: 'Oven Repair', urdu: 'اوون مرمت', category: 'Appliance Repair', icon: Flame, color: 'bg-tertiary-container/10 text-tertiary' },
  { id: 'geyser repair', label: 'Geyser Repair', urdu: 'گیزر مرمت', category: 'Appliance Repair', icon: Flame, color: 'bg-primary/10 text-primary' },
  { id: 'water dispenser repair', label: 'Water Dispenser Repair', urdu: 'واٹر ڈسپینسر مرمت', category: 'Appliance Repair', icon: Droplets, color: 'bg-secondary/10 text-secondary' },
  { id: 'TV repair', label: 'TV Repair', urdu: 'ٹی وی مرمت', category: 'Appliance Repair', icon: Tv, color: 'bg-on-surface-variant/10 text-on-surface-variant' },
  { id: 'iron repair', label: 'Iron Repair', urdu: 'استری مرمت', category: 'Appliance Repair', icon: Zap, color: 'bg-primary/10 text-primary' },
  { id: 'dishwasher repair', label: 'Dishwasher Repair', urdu: 'ڈش واشر مرمت', category: 'Appliance Repair', icon: Disc, color: 'bg-secondary/10 text-secondary' },

  // Vehicle Services (5)
  { id: 'car mechanic', label: 'Car Mechanic', urdu: 'گاڑی مستری', category: 'Vehicle Services', icon: Car, color: 'bg-on-surface-variant/10 text-on-surface-variant', featured: true },
  { id: 'bike mechanic', label: 'Bike Mechanic', urdu: 'موٹرسائیکل مستری', category: 'Vehicle Services', icon: Bike, color: 'bg-primary/10 text-primary' },
  { id: 'puncture repair', label: 'Puncture Repair', urdu: 'پنکچر مرمت', category: 'Vehicle Services', icon: CircleDot, color: 'bg-secondary/10 text-secondary' },
  { id: 'car wash', label: 'Car Wash', urdu: 'کار واش', category: 'Vehicle Services', icon: Droplets, color: 'bg-tertiary-container/10 text-tertiary' },
  { id: 'car towing', label: 'Car Towing', urdu: 'گاڑی ٹوئنگ', category: 'Vehicle Services', icon: Truck, color: 'bg-primary/10 text-primary' },

  // Healthcare at Home (5)
  { id: 'nurse', label: 'Nurse', urdu: 'نرس', category: 'Healthcare at Home', icon: Heart, color: 'bg-tertiary-container/10 text-tertiary', featured: true },
  { id: 'physiotherapist', label: 'Physiotherapist', urdu: 'فزیوتھراپسٹ', category: 'Healthcare at Home', icon: Activity, color: 'bg-secondary/10 text-secondary' },
  { id: 'doctor home visit', label: 'Doctor Home Visit', urdu: 'ڈاکٹر گھر پر', category: 'Healthcare at Home', icon: Stethoscope, color: 'bg-primary/10 text-primary' },
  { id: 'caretaker', label: 'Caretaker', urdu: 'نگہبان', category: 'Healthcare at Home', icon: UserCheck, color: 'bg-secondary/10 text-secondary' },
  { id: 'lab test', label: 'Lab Test', urdu: 'لیب ٹیسٹ', category: 'Healthcare at Home', icon: TestTube, color: 'bg-tertiary-container/10 text-tertiary' },

  // IT, Tech & Solar (5)
  { id: 'CCTV installation', label: 'CCTV Installation', urdu: 'سی سی ٹی وی کیمرہ', category: 'IT, Tech & Solar', icon: Camera, color: 'bg-primary/10 text-primary' },
  { id: 'networking & wifi', label: 'Networking & WiFi', urdu: 'وائی فائی / نیٹ ورک', category: 'IT, Tech & Solar', icon: Wifi, color: 'bg-secondary/10 text-secondary' },
  { id: 'phone repair', label: 'Phone Repair', urdu: 'موبائل مرمت', category: 'IT, Tech & Solar', icon: Smartphone, color: 'bg-on-surface-variant/10 text-on-surface-variant', featured: true },
  { id: 'computer repair', label: 'Computer Repair', urdu: 'کمپیوٹر مرمت', category: 'IT, Tech & Solar', icon: Laptop, color: 'bg-primary/10 text-primary' },
  { id: 'solar installation', label: 'Solar Installation', urdu: 'سولر پینل', category: 'IT, Tech & Solar', icon: Sun, color: 'bg-primary/10 text-primary', featured: true },

  // Construction & Renovation (6)
  { id: 'mason', label: 'Mason', urdu: 'راج مستری', category: 'Construction & Renovation', icon: BrickWall, color: 'bg-secondary/10 text-secondary' },
  { id: 'tiler', label: 'Tiler', urdu: 'ٹائل مستری', category: 'Construction & Renovation', icon: Grid3x3, color: 'bg-primary/10 text-primary' },
  { id: 'welder', label: 'Welder', urdu: 'ویلڈر', category: 'Construction & Renovation', icon: WeldIcon, color: 'bg-tertiary-container/10 text-tertiary' },
  { id: 'false ceiling', label: 'False Ceiling', urdu: 'فالس سیلنگ', category: 'Construction & Renovation', icon: Layers, color: 'bg-primary/10 text-primary' },
  { id: 'waterproofing', label: 'Waterproofing', urdu: 'واٹر پروفنگ', category: 'Construction & Renovation', icon: CloudRain, color: 'bg-secondary/10 text-secondary' },
  { id: 'interior designer', label: 'Interior Designer', urdu: 'انٹیریئر ڈیزائنر', category: 'Construction & Renovation', icon: Palette, color: 'bg-tertiary-container/10 text-tertiary' },

  // Pest Control (1)
  { id: 'pest control', label: 'Pest Control', urdu: 'کیڑے مار', category: 'Pest Control', icon: Bug, color: 'bg-primary/10 text-primary', featured: true },
];

export const SERVICE_CATEGORIES = Array.from(new Set(SERVICE_CATALOG.map((s) => s.category)));
