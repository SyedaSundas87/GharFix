export const PLACEHOLDER_PREFIX = '[';
export const PLACEHOLDER_SUFFIX = ']';

export function isPlaceholder(val: string | null): boolean {
  if (!val) return true;
  return val.startsWith(PLACEHOLDER_PREFIX) && val.endsWith(PLACEHOLDER_SUFFIX);
}

export const i18nResponses = {
  english: {
    askService: "What service do you need? (e.g., Plumber, AC Repair, Electrician)",
    askCity: "Which city, town, or village in Pakistan are you located in? (Any city, town, or place across Pakistan)",
    askArea: (city: string) => `Which area, sector, or locality in ${city} are you located in?`,
    confirmService: (service: string) => `I hear you need ${service}. Is that correct?`,
    ready: "Perfect! I have all the details. Finding the best service providers for you...",
    error: "Apologies! I'm having trouble connecting. Please try again."
  },
  urdu: {
    askService: "آپ کو کون سی سروس چاہیے؟ (مثلاً پلمبر، اے سی ریپیئر، الیکٹریشن)",
    askCity: "آپ پاکستان کے کس شہر، قصبے یا گاؤں میں ہیں؟ (پاکستان کی کسی بھی جگہ کا نام لکھیں)",
    askArea: (city: string) => `آپ ${city} کے کس علاقے، محلے یا سیکٹر میں ہیں؟`,
    confirmService: (service: string) => `مجھے سمجھ آیا کہ آپ کو ${service} چاہیے۔ کیا یہ درست ہے؟`,
    ready: "بہترین! میرے پاس تمام تفصیلات ہیں۔ آپ کے لیے بہترین سروس فراہم کرنے والے تلاش کر رہا ہوں...",
    error: "معذرت! مجھے رابطہ کرنے میں مسئلہ ہو رہا ہے۔ براہ کرم دوبارہ کوشش کریں۔"
  },
  roman_urdu: {
    askService: "Aap ko konsi service chahiye? (e.g., Plumber, AC Repair, Electrician)",
    askCity: "Aap Pakistan ke kis shehar, qasbay ya jagah par hain? (Pakistan ka koi bhi shehar ya town likhein)",
    askArea: (city: string) => `Aap ${city} ke kis area, mohallay ya sector mein hain?`,
    confirmService: (service: string) => `Mujhe samajh aaya ke aap ko ${service} chahiye. Kya yeh theek hai?`,
    ready: "Zabardast! Mere paas sari details hain. Aap ke liye best providers dhoond raha hoon...",
    error: "Maazrat! Connection mein masla hai. Please dobara try karein."
  }
};

// =========================
// CITY, TOWN & TEHSIL ALIASES (ALL PAKISTAN)
// =========================
export const cityAliases: Record<string, string[]> = {
  // Punjab — Major Cities & Towns
  Lahore:             ['lahore', 'لاہور', 'لہور', 'lhr'],
  Rawalpindi:         ['rawalpindi', 'pindi', 'راولپنڈی', 'پنڈی', 'rwp'],
  Faisalabad:         ['faisalabad', 'fsd', 'lyallpur', 'فیصل آباد', 'فیصلاباد', 'لائل پور'],
  Gujranwala:         ['gujranwala', 'گوجرانوالہ', 'gwl'],
  Multan:             ['multan', 'ملتان', 'mtn'],
  Sialkot:            ['sialkot', 'سیالکوٹ', 'skp'],
  Bahawalpur:         ['bahawalpur', 'بہاولپور', 'bwp'],
  Sargodha:           ['sargodha', 'سرگودھا'],
  Gujrat:             ['gujrat', 'گجرات'],
  Sheikhupura:        ['sheikhupura', 'شیخوپورہ'],
  Rahim_Yar_Khan:     ['rahim yar khan', 'ryk', 'رحیم یار خان'],
  Jhang:              ['jhang', 'جھنگ'],
  Kasur:              ['kasur', 'قصور'],
  Okara:              ['okara', 'اوکاڑہ'],
  Chiniot:            ['chiniot', 'چنیوٹ'],
  Hafizabad:          ['hafizabad', 'حافظ آباد'],
  Mandi_Bahauddin:    ['mandi bahauddin', 'منڈی بہاؤالدین'],
  Narowal:            ['narowal', 'نارووال'],
  Vehari:             ['vehari', 'وہاڑی'],
  Sahiwal:            ['sahiwal', 'ساہیوال'],
  Attock:             ['attock', 'اٹک', 'campbellpur'],
  Chakwal:            ['chakwal', 'چکوال'],
  Khushab:            ['khushab', 'خوشاب'],
  Pakpattan:          ['pakpattan', 'پاکپتن'],
  Khanewal:           ['khanewal', 'خانیوال'],
  Layyah:             ['layyah', 'لیہ'],
  Lodhran:            ['lodhran', 'لودھراں'],
  Muzaffargarh:       ['muzaffargarh', 'مظفرگڑھ'],
  Rajanpur:           ['rajanpur', 'راجن پور'],
  Bhakkar:            ['bhakkar', 'بھکر'],
  Mianwali:           ['mianwali', 'میانوالی'],
  Toba_Tek_Singh:     ['toba tek singh', 'tts', 'ٹوبہ ٹیک سنگھ'],
  Dera_Ghazi_Khan:    ['dera ghazi khan', 'dg khan', 'ڈیرہ غازی خان'],
  Bahawalnagar:       ['bahawalnagar', 'بہاولنگر'],
  Nankana_Sahib:      ['nankana sahib', 'nankana', 'ننکانہ صاحب'],
  Jhelum:             ['jhelum', 'جہلم'],
  Wah_Cantt:          ['wah cantt', 'wah', 'واہ کینٹ'],
  Taxila:             ['taxila', 'ٹیکسلا'],
  Murree:             ['murree', 'مری'],
  Gujar_Khan:         ['gujar khan', 'گوجر خان'],
  Kamoke:             ['kamoke', 'کامونکی'],
  Wazirabad:          ['wazirabad', 'وزیرآباد'],
  Daska:              ['daska', 'ڈسکہ'],
  Sambrial:           ['sambrial', 'سمبڑیال'],
  Pasrur:             ['pasrur', 'پسرور'],
  Shakargarh:         ['shakargarh', 'شکرگڑھ'],
  Muridke:            ['muridke', 'مریدکے'],
  Pattoki:            ['pattoki', 'پتوکی'],
  Chunian:            ['chunian', 'چونیاں'],
  Dipalpur:           ['dipalpur', 'دیپالپور'],
  Arifwala:           ['arifwala', 'عارف والا'],
  Burewala:           ['burewala', 'بوریوالا'],
  Mailsi:             ['mailsi', 'میلسی'],
  Chishtian:          ['chishtian', 'چشتیاں'],
  Haroonabad:         ['haroonabad', 'ہارون آباد'],
  Hasilpur:           ['hasilpur', 'حاصل پور'],
  Fort_Abbas:         ['fort abbas', 'فورٹ عباس'],
  Sadiqabad:          ['sadiqabad', 'صادق آباد'],
  Khanpur:            ['khanpur', 'خانپور'],
  Liaquatpur:         ['liaquatpur', 'لیاقت پور'],
  Ahmadpur_East:      ['ahmadpur east', 'احمد پور شرقیہ'],
  Shujabad:           ['shujabad', 'شجاع آباد'],
  Kot_Addu:           ['kot addu', 'کوٹ ادو'],
  Taunsa:             ['taunsa', 'تونسہ'],
  Jampur:             ['jampur', 'جام پور'],
  Bhalwal:            ['bhalwal', 'بھلوال'],
  Bhera:              ['bhera', 'بھیرہ'],
  Jauharabad:         ['jauharabad', 'جوہرآباد'],
  Lalamusa:           ['lalamusa', 'لالہ موسیٰ'],
  Kharian:            ['kharian', 'کھاریاں'],
  Sarai_Alamgir:      ['sarai alamgir', 'سرائے عالمگیر'],
  Phalia:             ['phalia', 'پھالیہ'],
  Malakwal:           ['malakwal', 'ملکوال'],
  Pind_Dadan_Khan:    ['pind dadan khan', 'پنڈ دادن خان'],
  Talagang:           ['talagang', 'تلہ گنگ'],
  Kallar_Kahar:       ['kallar kahar', 'کلر کہار'],
  Hassan_Abdal:       ['hassan abdal', 'حسن ابدال'],
  Fateh_Jang:         ['fateh jang', 'فتح جنگ'],
  Kahuta:             ['kahuta', 'کہوٹہ'],
  Gojra:              ['gojra', 'گوجرہ'],
  Kamalia:            ['kamalia', 'کمالیہ'],
  Jaranwala:          ['jaranwala', 'جڑانوالہ'],
  Samundri:           ['samundri', 'سمندری'],
  Chichawatni:        ['chichawatni', 'چیچہ وطنی'],
  Mian_Channu:        ['mian channu', 'میاں چنوں'],
  Kabirwala:          ['kabirwala', 'کبیر والا'],
  Renala_Khurd:       ['renala khurd', 'رینالہ خورد'],
  Shorkot:            ['shorkot', 'شورکوٹ'],

  // Sindh — Cities & Towns
  Karachi:            ['karachi', 'کراچی', 'کراچي', 'khi'],
  Hyderabad:          ['hyderabad', 'حیدرآباد', 'hyd', 'hyderabad sindh'],
  Sukkur:             ['sukkur', 'سکھر'],
  Larkana:            ['larkana', 'لاڑکانہ'],
  Nawabshah:          ['nawabshah', 'نوابشاہ', 'shaheed benazirabad'],
  Mirpurkhas:         ['mirpurkhas', 'میرپور خاص'],
  Jacobabad:          ['jacobabad', 'جیکب آباد'],
  Shikarpur:          ['shikarpur', 'شکارپور'],
  Khairpur:           ['khairpur', 'خیرپور'],
  Dadu:               ['dadu', 'دادو', 'ڈاڈو'],
  Thatta:             ['thatta', 'ٹھٹہ'],
  Badin:              ['badin', 'بدین'],
  Jamshoro:           ['jamshoro', 'جامشورو'],
  Kotri:              ['kotri', 'کوٹری'],
  Tando_Allahyar:     ['tando allahyar', 'ٹنڈو الہیار'],
  Tando_Adam:         ['tando adam', 'ٹنڈو آدم'],
  Tando_Muhammad_Khan:['tando muhammad khan', 'ٹنڈو محمد خان'],
  Sanghar:            ['sanghar', 'سانگھڑ'],
  Shahdadpur:         ['shahdadpur', 'شہدادپور'],
  Mirpur_Mathelo:     ['mirpur mathelo', 'میرپور ماتھیلو'],
  Ghotki:             ['ghotki', 'گھوٹکی'],
  Daharki:            ['daharki', 'ڈہرکی'],
  Pano_Akil:          ['pano akil', 'پنو عاقل'],
  Rohri:              ['rohri', 'روہڑی'],
  Moro:               ['moro', 'مورو'],
  Naushahro_Feroze:   ['naushahro feroze', 'نوشہرو فیروز'],
  Kandhkot:           ['kandhkot', 'کندھ کوٹ'],
  Kashmore:           ['kashmore', 'کشمور'],
  Qambar:             ['qambar', 'قمبر'],
  Shahdadkot:         ['shahdadkot', 'شہدادکوٹ'],
  Sehwan:             ['sehwan', 'سیہون'],
  Matiari:            ['matiari', 'مٹیاری'],
  Hala:               ['hala', 'ہالا'],
  Sujawal:            ['sujawal', 'سجاول'],
  Umerkot:            ['umerkot', 'عمرکوٹ'],
  Mithi:              ['mithi', 'مٹھی'],
  Tharparkar:         ['tharparkar', 'تھرپارکر'],

  // KPK — Cities & Towns
  Peshawar:           ['peshawar', 'پشاور', 'pew'],
  Mardan:             ['mardan', 'مردان'],
  Mingora:            ['mingora', 'منگورہ', 'swat', 'سوات'],
  Abbottabad:         ['abbottabad', 'ایبٹ آباد', 'abt'],
  Mansehra:           ['mansehra', 'مانسہرہ'],
  Kohat:              ['kohat', 'کوہاٹ'],
  Bannu:              ['bannu', 'بنوں'],
  Dera_Ismail_Khan:   ['dera ismail khan', 'di khan', 'ڈیرہ اسماعیل خان'],
  Swabi:              ['swabi', 'صوابی'],
  Nowshera:           ['nowshera', 'نوشہرہ'],
  Charsadda:          ['charsadda', 'چارسدہ'],
  Haripur:            ['haripur', 'ہری پور'],
  Karak:              ['karak', 'کرک'],
  Hangu:              ['hangu', 'ہنگو'],
  Havelian:           ['havelian', 'حویلیاں'],
  Battagram:          ['battagram', 'بٹگرام'],
  Chitral:            ['chitral', 'چترال'],
  Timergara:          ['timergara', 'تیمرگرہ'],
  Dir:                ['upper dir', 'lower dir', 'دیر'],
  Chakdara:           ['chakdara', 'چکدرہ'],
  Batkhela:           ['batkhela', 'بٹ خیلہ'],
  Malakand:           ['malakand', 'مالاکنڈ'],
  Buner:              ['buner', 'بونیر'],
  Shangla:            ['shangla', 'شانگلہ'],
  Lakki_Marwat:       ['lakki marwat', 'لکی مروت'],
  Tank:               ['tank', 'ٹانک'],
  Parachinar:         ['parachinar', 'پاراچنار'],
  Risalpur:           ['risalpur', 'رسالپور'],
  Pabbi:              ['pabbi', 'پبی'],
  Takht_i_Bahi:       ['takht-i-bahi', 'takht bhai', 'تخت بھائی'],
  Shabqadar:          ['shabqadar', 'شبقدر'],
  Topi:               ['topi', 'ٹوپی'],

  // Balochistan — Cities & Towns
  Quetta:             ['quetta', 'کوئٹہ', 'uqt'],
  Turbat:             ['turbat', 'تربت'],
  Khuzdar:            ['khuzdar', 'خضدار'],
  Gwadar:             ['gwadar', 'گوادر'],
  Hub:                ['hub chowki', 'hub city', 'حب چوکی', 'حب'],
  Chaman:             ['chaman', 'چمن'],
  Zhob:               ['zhob', 'ژوب'],
  Dera_Bugti:         ['dera bugti', 'ڈیرہ بگٹی'],
  Sibi:               ['sibi', 'سبی'],
  Loralai:            ['loralai', 'لورالائی'],
  Kalat:              ['kalat', 'قلات'],
  Mastung:            ['mastung', 'مستونگ'],
  Ziarat:             ['ziarat', 'زیارت'],
  Pishin:             ['pishin', 'پشین'],
  Nushki:             ['nushki', 'نوشکی'],
  Panjgur:            ['panjgur', 'پنجگور'],
  Pasni:              ['pasni', 'پسنی'],
  Usta_Muhammad:      ['usta muhammad', 'اوستہ محمد'],
  Dera_Allah_Yar:     ['dera allah yar', 'ڈیرہ اللہ یار'],
  Kharan:             ['kharan', 'خاران'],
  Lasbela:            ['lasbela', 'لسبیلہ'],

  // Azad Kashmir & Gilgit-Baltistan
  Muzaffarabad:       ['muzaffarabad', 'مظفرآباد', 'azad kashmir'],
  Mirpur_AJK:         ['mirpur ajk', 'mirpur azad kashmir', 'mirpur', 'میرپور آزاد کشمیر', 'میرپور'],
  Kotli:              ['kotli', 'کوٹلی'],
  Bhimber:            ['bhimber', 'بھمبر'],
  Rawalakot:          ['rawalakot', 'راولاکوٹ'],
  Bagh:               ['bagh', 'باغ'],
  Neelum:             ['neelum', 'athmuqam', 'نیلم'],
  Gilgit:             ['gilgit', 'گلگت'],
  Skardu:             ['skardu', 'سکردو'],
  Hunza:              ['hunza', 'karimabad', 'ہنزہ'],
  Chilas:             ['chilas', 'چلاس'],
  Ghizer:             ['ghizer', 'gahkuch', 'غذر'],
  Astore:             ['astore', 'استور'],
  Khaplu:             ['khaplu', 'خپلو'],

  // ICT
  Islamabad:          ['islamabad', 'اسلام آباد', 'اسلام آبا', 'isb', 'ict'],
};

// =========================
// AREA ALIASES
// =========================
export const areaAliases: Record<string, string[]> = {
  // --- Lahore ---
  'Johar Town':              ['johar town', 'johartown', 'جوہر ٹاؤن', 'jt'],
  'Model Town':              ['model town', 'ماڈل ٹاؤن', 'mt'],
  'DHA Lahore':              ['dha lahore', 'ڈی ایچ اے لاہور'],
  'Bahria Town Lahore':      ['bahria town lahore', 'bahria lahore', 'بحریہ ٹاؤن لاہور'],
  'Gulshan-e-Ravi':          ['gulshan-e-ravi', 'gulshan e ravi', 'گلشن راوی'],
  'Iqbal Town':              ['iqbal town', 'اقبال ٹاؤن'],
  'Faisal Town':             ['faisal town', 'فیصل ٹاؤن'],
  'Wapda Town':              ['wapda town', 'واپڈا ٹاؤن'],
  'Township':                ['township', 'ٹاؤن شپ'],
  'Cantt Lahore':            ['cantt lahore', 'lahore cantt', 'کینٹ لاہور', 'چھاونی'],
  'Allama Iqbal Town':       ['allama iqbal town', 'علامہ اقبال ٹاؤن'],
  'Askari Lahore':           ['askari lahore', 'عسکری لاہور'],
  'Thokar Niaz Baig':        ['thokar niaz baig', 'niaz baig', 'ٹھوکر نیاز بیگ'],
  'Mall Road Lahore':        ['mall road', 'مال روڈ'],
  'Anarkali':                ['anarkali', 'انارکلی'],
  'Saddar Lahore':           ['saddar lahore', 'صدر لاہور'],
  // --- Karachi ---
  'Clifton':                 ['clifton', 'کلفٹن', 'clifton block'],
  'DHA Karachi':             ['dha karachi', 'dha defence karachi', 'ڈی ایچ اے کراچی'],
  'Bahria Town Karachi':     ['bahria town karachi', 'btk', 'بحریہ ٹاؤن کراچی'],
  'PECHS':                   ['pechs', 'پی ای سی ایچ ایس'],
  'Gulshan-e-Iqbal':         ['gulshan-e-iqbal', 'gulshan iqbal', 'گلشن اقبال'],
  'North Nazimabad':         ['north nazimabad', 'نارتھ ناظم آباد'],
  'Nazimabad':               ['nazimabad', 'ناظم آباد'],
  'Korangi':                 ['korangi', 'کورنگی'],
  'Landhi':                  ['landhi', 'لانڈھی'],
  'Malir':                   ['malir', 'ملیر'],
  'Saddar Karachi':          ['saddar karachi', 'صدر کراچی'],
  'Orangi Town':             ['orangi town', 'orangi', 'اورنگی ٹاؤن'],
  'Liaquatabad':             ['liaquatabad', 'لیاقت آباد'],
  'Federal B Area':          ['federal b area', 'fb area', 'ایف بی ایریا'],
  'Surjani Town':            ['surjani town', 'سرجانی ٹاؤن'],
  'Scheme 33':               ['scheme 33', 'اسکیم 33'],
  'Gulistan-e-Jauhar':       ['gulistan-e-jauhar', 'jauhar', 'گلستان جوہر'],
  // --- Islamabad ---
  'F-6':                     ['f-6', 'f6', 'sector f-6', 'ایف چھ'],
  'F-7':                     ['f-7', 'f7', 'sector f-7', 'ایف سات'],
  'F-8':                     ['f-8', 'f8', 'sector f-8'],
  'F-10':                    ['f-10', 'f10', 'sector f-10', 'ایف دس'],
  'F-11':                    ['f-11', 'f11', 'sector f-11', 'ایف گیارہ'],
  'G-9':                     ['g-9', 'g9', 'sector g-9'],
  'G-10':                    ['g-10', 'g10', 'sector g-10'],
  'G-11':                    ['g-11', 'g11', 'sector g-11'],
  'G-13':                    ['g-13', 'g13', 'sector g-13', 'جی تیرہ'],
  'G-14':                    ['g-14', 'g14', 'sector g-14', 'جی چودہ'],
  'E-7':                     ['e-7', 'e7', 'sector e-7', 'ای سات'],
  'I-8':                     ['i-8', 'i8', 'sector i-8', 'آئی آٹھ'],
  'I-10':                    ['i-10', 'i10', 'sector i-10'],
  'Blue Area':               ['blue area', 'بلیو ایریا'],
  'Bahria Town Islamabad':   ['bahria town islamabad', 'bahria islamabad', 'بحریہ ٹاؤن اسلام آباد'],
  'DHA Islamabad':           ['dha islamabad', 'ڈی ایچ اے اسلام آباد'],
  'Bani Gala':               ['bani gala', 'بنی گالہ'],
  'PWD':                     ['pwd', 'پی ڈبلیو ڈی'],
  'Soan Garden':             ['soan garden', 'سوان گارڈن'],
  // --- Rawalpindi ---
  'Saddar Rawalpindi':       ['saddar rawalpindi', 'saddar pindi', 'صدر راولپنڈی'],
  'Cantt Rawalpindi':        ['cantt rawalpindi', 'pindi cantt', 'راولپنڈی کینٹ'],
  'Bahria Town Rawalpindi':  ['bahria town rawalpindi', 'bahria pindi', 'بحریہ ٹاؤن راولپنڈی'],
  'DHA Rawalpindi':          ['dha rawalpindi', 'dha pindi', 'ڈی ایچ اے راولپنڈی'],
  'Satellite Town':          ['satellite town', 'سیٹلائٹ ٹاؤن'],
  'Chakri Road':             ['chakri road', 'چکری روڈ'],
  'Adiala Road':             ['adiala road', 'ادیالہ روڈ'],
  // --- Faisalabad ---
  'Peoples Colony':          ['peoples colony', 'پیپلز کالونی'],
  'Ghulam Muhammad Abad':    ['ghulam muhammad abad', 'gm abad', 'غلام محمد آباد'],
  'Jinnah Colony':           ['jinnah colony', 'جناح کالونی'],
  'Susan Road':              ['susan road', 'سوسن روڈ'],
  'Satiana Road':            ['satiana road', 'ستیانہ روڈ'],
  // --- Multan ---
  'Cantt Multan':            ['cantt multan', 'multan cantt', 'ملتان کینٹ'],
  'Shah Rukn-e-Alam':        ['shah rukn-e-alam', 'shah rukn alam', 'شاہ رکن عالم'],
  'Gulgasht Colony':         ['gulgasht colony', 'گلگشت کالونی'],
  'DHA Multan':              ['dha multan', 'ڈی ایچ اے ملتان'],
  // --- Gujranwala ---
  'Model Town Gujranwala':   ['model town gujranwala', 'ماڈل ٹاؤن گوجرانوالہ'],
  'Peoples Colony Gujranwala': ['peoples colony gujranwala', 'پیپلز کالونی گوجرانوالہ'],
  // --- Peshawar ---
  'Hayatabad':               ['hayatabad', 'حیات آباد'],
  'University Town':         ['university town', 'uni town', 'یونیورسٹی ٹاؤن'],
  'Cantt Peshawar':          ['cantt peshawar', 'peshawar cantt', 'پشاور کینٹ'],
  'Saddar Peshawar':         ['saddar peshawar', 'صدر پشاور'],
  // --- Quetta ---
  'Satellite Town Quetta':   ['satellite town quetta', 'سیٹلائٹ ٹاؤن کوئٹہ'],
  'Cantt Quetta':            ['cantt quetta', 'quetta cantt', 'کوئٹہ کینٹ'],
  'Jinnah Town':             ['jinnah town', 'جناح ٹاؤن'],
  // --- Islamabad Suburbs & More ---
  'Bhara Kahu':              ['bhara kahu', 'barakahu', 'بھارہ کہو'],
  'Tarnol':                  ['tarnol', 'ترنول'],
  'Rawat':                   ['rawat', 'روات'],
  'Chak Shahzad':            ['chak shahzad', 'چک شہزاد'],
  'Ghauri Town':             ['ghauri town', 'غوری ٹاؤن'],
  'Gulberg':                 ['gulberg', 'گلبرگ'],
  'Cavalry Ground':          ['cavalry ground', 'کیولری گراؤنڈ'],
  'Garden Town':             ['garden town', 'گارڈن ٹاؤن'],
  'Shadman':                 ['shadman', 'شادمان'],
  'Latifabad':               ['latifabad', 'لطیف آباد'],
  'Qasimabad':               ['qasimabad', 'قاسم آباد'],
  // --- Generic / Multi-city ---
  'Main Bazar':              ['main bazar', 'main bazaar', 'مین بازار', 'bazar'],
  'Downtown':                ['downtown', 'city center', 'city centre'],
  'Cantt':                   ['cantt', 'cantonment', 'کینٹ', 'چھاونی'],
  'DHA':                     ['dha', 'ڈی ایچ اے', 'defence', 'ڈیفنس', 'dha phase'],
  'Bahria Town':             ['bahria town', 'بحریہ ٹاؤن', 'bahria', 'بحریہ'],
  'Askari':                  ['askari', 'عسکری'],
};

// =========================
// SERVICE ALIASES
// =========================
export const serviceAliases: Record<string, string[]> = {
  // ── ORIGINAL ──
  "AC repair": [
    "ac", "ac technician", "ac repair", "air conditioner", "ac kharab", "cooling", "compressor", "thanda nahi",
    "ac service", "ac installation", "ac gas", "uninstallation",
    "اے سی", "ایئر کنڈیشنر", "اے سی خراب", "ٹھنڈا نہیں", "کمپریسر",
    "اے سی سروس", "اے سی مرمت", "ائیر کنڈیشنر",
  ],
  plumber: [
    "plumber", "pipe", "leak", "tap", "water", "pani", "nalka", "washroom", "toilet", "tank",
    "پلمبر", "پائپ", "لیکیج", "پانی لیک", "نل", "پانی", "واش روم", "ٹوائلٹ", "ٹینک", "نلکا",
  ],
  electrician: [
    "electrician", "light", "switch", "wiring", "spark", "bijli", "fan", "ups", "solar panel",
    "الیکٹریشن", "بجلی", "لائٹ", "سوئچ", "وائرنگ", "پنکھا", "یو پی ایس",
  ],
  carpenter: [
    "carpenter", "wood", "furniture", "door", "wardrobe", "cabinet", "almari",
    "کارپینٹر", "لکڑی", "فرنیچر", "دروازہ", "بڑھئی", "الماری",
  ],
  painter: [
    "painter", "paint", "paint karwana", "wall paint", "rang", "colour", "color",
    "پینٹر", "رنگ", "پینٹ", "دیوار رنگ",
  ],
  tutor: [
    "tutor", "teacher", "home tuition", "math teacher", "tuition", "teacher chahiye",
    "استاد", "ٹیوشن", "ٹیچر", "پڑھانا", "گھر ٹیوشن",
  ],
  beautician: [
    "beautician", "makeup", "facial", "parlor", "waxing", "threading", "mehndi",
    "بیوٹیشن", "میک اپ", "فیشل", "پارلر", "خوبصورتی", "مہندی",
  ],
  "generator mechanic": [
    "generator", "genset", "gen mechanic",
    "جنریٹر", "جنریٹر مستری",
  ],
  // ── HOME SERVICES ──
  maid: [
    "maid", "house maid", "cleaning lady", "helper", "kaam wali", "bai",
    "ماسی", "کام والی", "گھریلو ملازم",
  ],
  cook: [
    "cook", "chef", "cooking", "khana banana", "bawarchi", "kitchen help",
    "باورچی", "کھانا", "پکانا", "شیف", "کھانا بنانا",
  ],
  laundry: [
    "laundry", "ironing", "dry clean", "press clothes", "kapray press",
    "لانڈری", "استری", "کپڑے پریس", "ڈرائی کلین", "کپڑے دھونا",
  ],
  "deep cleaning": [
    "deep cleaning", "sofa cleaning", "carpet cleaning", "mattress cleaning",
    "floor cleaning", "house cleaning", "home cleaning", "ghar ki safai",
    "گھر کی صفائی", "صوفہ صفائی", "قالین صفائی", "فرش صفائی",
  ],
  "water tank cleaning": [
    "water tank cleaning", "tank cleaning", "tanki safai",
    "ٹینکی صفائی", "پانی کی ٹینکی",
  ],
  gardener: [
    "gardener", "garden", "plants", "lawn", "mali", "tree cutting",
    "مالی", "باغبان", "پودے", "گارڈن", "لان",
  ],
  driver: [
    "driver", "personal driver", "chauffeur", "car driver", "driver chahiye",
    "ڈرائیور", "گاڑی چلانا",
  ],
  "security guard": [
    "security guard", "guard", "chowkidar", "watchman",
    "چوکیدار", "سیکیورٹی گارڈ",
  ],
  // ── APPLIANCE REPAIR ──
  "fridge repair": [
    "fridge", "refrigerator", "fridge kharab", "fridge repair",
    "فریج", "ریفریجریٹر", "فریج خراب", "فریج ٹھنڈا نہیں",
  ],
  "washing machine repair": [
    "washing machine", "washer", "washing machine kharab", "drum",
    "واشنگ مشین", "واشر", "واشنگ مشین خراب",
  ],
  "microwave repair": [
    "microwave", "microwave kharab",
    "مائیکرو ویو", "مائیکرو ویو خراب",
  ],
  "oven repair": [
    "oven repair", "oven kharab", "baking oven",
    "اوون خراب", "اوون مرمت",
  ],
  "geyser repair": [
    "geyser", "water heater", "geyser kharab", "hot water",
    "گیزر", "واٹر ہیٹر", "گیزر خراب", "گرم پانی",
  ],
  "water dispenser repair": [
    "water dispenser", "dispenser kharab",
    "واٹر ڈسپینسر", "ڈسپینسر خراب",
  ],
  "TV repair": [
    "tv repair", "television", "lcd repair", "led repair", "screen repair",
    "ٹی وی خراب", "ایل سی ڈی", "ایل ای ڈی", "ٹی وی مرمت",
  ],
  "iron repair": [
    "iron repair", "steam iron repair",
    "استری خراب", "آئرن مرمت",
  ],
  "dishwasher repair": [
    "dishwasher", "dish washer repair",
    "ڈش واشر", "ڈش واشر خراب",
  ],
  // ── VEHICLE SERVICES ──
  "car mechanic": [
    "car mechanic", "car repair", "auto mechanic", "engine repair", "car service",
    "gaari kharab", "car breakdown", "car oil change",
    "گاڑی مستری", "کار مکینک", "کار خراب", "گاڑی خراب", "انجن",
  ],
  "bike mechanic": [
    "bike mechanic", "motorcycle mechanic", "bike repair", "motorbike repair",
    "bike kharab", "motorcycle service",
    "بائیک مستری", "موٹرسائیکل مکینک", "بائیک خراب",
  ],
  "puncture repair": [
    "puncture", "tyre repair", "flat tyre", "tire",
    "پنکچر", "ٹائر", "ٹائر خراب",
  ],
  "car wash": [
    "car wash", "vehicle wash", "auto wash", "car cleaning",
    "کار واش", "گاڑی دھونا",
  ],
  "car towing": [
    "tow", "towing", "breakdown towing", "car tow",
    "ٹوئنگ", "گاڑی اٹھانا",
  ],
  // ── HEALTHCARE ──
  nurse: [
    "nurse", "home nurse", "nursing", "patient care", "drip", "injection",
    "نرس", "ہوم نرس", "مریض کی دیکھ بھال", "انجیکشن", "ڈرپ",
  ],
  physiotherapist: [
    "physiotherapist", "physiotherapy", "physio", "exercise therapy",
    "فزیوتھراپسٹ", "فزیوتھراپی",
  ],
  "doctor home visit": [
    "doctor", "home visit", "doctor visit", "physician", "gp",
    "ڈاکٹر", "ڈاکٹر گھر", "معالج",
  ],
  caretaker: [
    "caretaker", "elderly care", "old age care", "patient attendant",
    "نگہبان", "بزرگ کی دیکھ بھال",
  ],
  "lab test": [
    "lab test", "blood test", "pathology", "home sample", "test at home",
    "لیب ٹیسٹ", "خون کا ٹیسٹ", "گھر پر ٹیسٹ",
  ],
  // ── IT & TECH ──
  "CCTV installation": [
    "cctv", "cctv installation", "camera installation", "security camera",
    "سی سی ٹی وی", "کیمرہ", "سیکیورٹی کیمرہ",
  ],
  "networking & wifi": [
    "networking", "wifi", "router", "internet setup", "lan", "wifi setup",
    "نیٹ ورکنگ", "وائی فائی", "روٹر", "انٹرنیٹ سیٹ اپ",
  ],
  "phone repair": [
    "phone repair", "mobile repair", "screen replacement", "mobile kharab",
    "phone screen", "battery replacement",
    "موبائل مرمت", "فون خراب", "اسکرین ٹوٹی", "بیٹری",
  ],
  "computer repair": [
    "computer repair", "laptop repair", "pc repair", "computer kharab",
    "laptop kharab", "format", "reinstall windows",
    "کمپیوٹر مرمت", "لیپ ٹاپ خراب", "فارمیٹ",
  ],
  "solar installation": [
    "solar panel", "solar installation", "solar system", "solar setup",
    "سولر پینل", "سولر سسٹم",
  ],
  // ── CONSTRUCTION & RENOVATION ──
  mason: [
    "mason", "brick work", "construction", "repair wall", "plaster",
    "راج مستری", "چنائی", "دیوار", "پلستر",
  ],
  tiler: [
    "tiler", "tile work", "tiles", "floor tiles", "bathroom tiles",
    "ٹائل مستری", "ٹائلیں", "فرش ٹائل",
  ],
  welder: [
    "welder", "welding", "gate welding", "grill",
    "ویلڈر", "ویلڈنگ", "گیٹ", "گرل",
  ],
  "false ceiling": [
    "false ceiling", "pop ceiling", "ceiling work", "gypsum",
    "فالس سیلنگ", "پی او پی", "چھت کام",
  ],
  waterproofing: [
    "waterproofing", "roof leakage", "seepage", "water seepage", "damp wall",
    "واٹر پروفنگ", "چھت رسنا", "نمی", "لیکیج",
  ],
  "interior designer": [
    "interior designer", "interior design", "home design", "decor",
    "انٹیریئر ڈیزائنر", "گھر سجانا",
  ],
  // ── PEST CONTROL ──
  "pest control": [
    "pest control", "fumigation", "termite", "cockroach", "rats", "mice",
    "mosquito spray", "bed bugs", "insects",
    "کیڑے مار", "فیومیگیشن", "دیمک", "چوہے", "مچھر", "کیڑے",
  ],
};

// =========================
// FUZZY / PHONETIC HELPERS
// =========================

/**
 * Phonetic normalizer for Pakistani-accented speech-to-text.
 * Collapses vowel/consonant variations so "lahaur", "lehor", "lahor"
 * all reduce to the same phonetic key.
 *
 * Less aggressive than before — only normalizes actual ambiguous sounds
 * rather than collapsing ALL vowels, which caused false positives.
 */
function phoneticNormalize(str: string): string {
  return str
    .toLowerCase()
    // "-cian", "-tion", "-shun", "-shan" endings all sound like "shun"
    .replace(/(cian|tion|sion|shun|shan)\b/g, 'shn')
    // Normalize common Pakistani pronunciation variants
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/sh/g, 's')
    .replace(/ch/g, 'c')
    .replace(/wh/g, 'w')
    .replace(/ck/g, 'k')
    .replace(/qu/g, 'k')
    // Vowel normalization: collapse only clearly equivalent sounds
    .replace(/ou/g, 'o')           // "lahaur" → "lahor"
    .replace(/oo/g, 'u')           // "moosa" → "musa"
    .replace(/ee/g, 'i')           // "beet" → "bit"
    .replace(/ei/g, 'i')
    .replace(/ae/g, 'a')
    .replace(/ai/g, 'a')
    .replace(/ay/g, 'a')
    .replace(/ey/g, 'e')
    .replace(/ie/g, 'i')
    // Drop silent trailing 'e' only after consonants
    .replace(/([^aeiou])e$/, '$1')
    // Collapse repeated characters
    .replace(/(.)\1+/g, '$1')
    .trim();
}

/** Levenshtein edit distance between two strings */
function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}

/**
 * Returns true if `word` is a close phonetic/fuzzy match to `alias`.
 * Only applies to Latin-script aliases of 4+ characters.
 * Threshold: 1 edit per 4 chars — e.g. alias length 8 → threshold 2.
 */
function fuzzyMatch(word: string, alias: string): boolean {
  if (/[\u0600-\u06FF]/.test(alias) || alias.length < 4) return false;
  const pw = phoneticNormalize(word);
  const pa = phoneticNormalize(alias);
  if (pw === pa) return true;
  const threshold = Math.max(1, Math.floor(alias.length / 4));
  return levenshtein(pw, pa) <= threshold;
}

/**
 * Core fuzzy lookup: finds the best fuzzy match for any word (or phrase window)
 * in the input against all aliases in a given dictionary.
 *
 * Returns { matched: canonicalName, heard: whatUserSaid } or null.
 */
function fuzzyLookup(
  normalizedInput: string,
  dict: Record<string, string[]>
): { matched: string; heard: string } | null {
  const words = normalizedInput.split(/\s+/);
  let bestScore = Infinity;
  let bestMatch: string | null = null;
  let bestHeard: string | null = null;

  for (const [canonicalName, aliases] of Object.entries(dict)) {
    for (const alias of aliases) {
      if (/[\u0600-\u06FF]/.test(alias) || alias.length < 4) continue;

      const aliasWords = alias.split(/\s+/);

      if (aliasWords.length === 1) {
        for (const word of words) {
          if (word.length < 3) continue;
          const score = levenshtein(phoneticNormalize(word), phoneticNormalize(alias));
          const threshold = Math.max(1, Math.floor(alias.length / 4));
          if (score <= threshold && score < bestScore) {
            bestScore = score;
            bestMatch = canonicalName;
            bestHeard = word;
          }
        }
      } else {
        for (let i = 0; i <= words.length - aliasWords.length; i++) {
          const chunk = words.slice(i, i + aliasWords.length).join(' ');
          const score = levenshtein(phoneticNormalize(chunk), phoneticNormalize(alias));
          const threshold = Math.max(1, Math.floor(alias.length / 4));
          if (score <= threshold && score < bestScore) {
            bestScore = score;
            bestMatch = canonicalName;
            bestHeard = chunk;
          }
        }
      }
    }
  }

  return bestMatch ? { matched: bestMatch, heard: bestHeard! } : null;
}

/**
 * Like fuzzyLookup, but returns ALL fuzzy matches above threshold —
 * used for services where a user may request multiple at once.
 * Each word/chunk in the input is tested independently, so
 * "plummer and electrishun" finds both "plumber" and "electrician".
 *
 * A word already claimed by an exact match is skipped to avoid double-counting.
 */
const LOCATION_STOPWORDS = new Set([
  'main', 'chak', 'ward', 'bazar', 'bazaar', 'town', 'city', 'road', 'gali',
  'block', 'phase', 'sector', 'colony', 'mohalla', 'village', 'cantt',
  'near', 'from', 'with', 'need', 'want', 'here', 'area', 'place', 'home',
]);

function fuzzyLookupAll(
  normalizedInput: string,
  dict: Record<string, string[]>,
  alreadyMatched: Set<string>
): Array<{ matched: string; heard: string }> {
  const words = normalizedInput.split(/\s+/);
  // Track which input word positions have been consumed so we don't match twice
  const usedPositions = new Set<number>();
  const results: Array<{ matched: string; heard: string }> = [];

  // Build candidate list: (canonicalName, alias, score, startIdx, length)
  type Candidate = { canonical: string; heard: string; score: number; start: number; len: number };
  const candidates: Candidate[] = [];

  for (const [canonicalName, aliases] of Object.entries(dict)) {
    if (alreadyMatched.has(canonicalName)) continue;

    for (const alias of aliases) {
      // Require 5+ chars for single-word fuzzy service matching to avoid false positives like main->maid or chak->cook
      if (/[\u0600-\u06FF]/.test(alias) || alias.length < 5) continue;

      const aliasWords = alias.split(/\s+/);
      const threshold = Math.max(1, Math.floor(alias.length / 4));

      if (aliasWords.length === 1) {
        for (let wi = 0; wi < words.length; wi++) {
          const word = words[wi].replace(/[^a-z0-9]/gi, '');
          if (word.length < 4 || LOCATION_STOPWORDS.has(word)) continue;
          const score = levenshtein(phoneticNormalize(word), phoneticNormalize(alias));
          if (score <= threshold && (alias.length >= 6 || score <= 1)) {
            candidates.push({ canonical: canonicalName, heard: word, score, start: wi, len: 1 });
          }
        }
      } else {
        for (let i = 0; i <= words.length - aliasWords.length; i++) {
          const chunkWords = words.slice(i, i + aliasWords.length).map((w) => w.replace(/[^a-z0-9]/gi, ''));
          if (chunkWords.some((w) => !w || LOCATION_STOPWORDS.has(w))) continue;
          const allWordsClose = aliasWords.every((aw, idx) => {
            const cw = chunkWords[idx];
            const wordThreshold = aw.length <= 3 ? 0 : Math.max(1, Math.floor(aw.length / 4));
            return levenshtein(phoneticNormalize(cw), phoneticNormalize(aw)) <= wordThreshold;
          });
          if (!allWordsClose) continue;
          const chunk = chunkWords.join(' ');
          const score = levenshtein(phoneticNormalize(chunk), phoneticNormalize(alias));
          if (score <= threshold) {
            candidates.push({ canonical: canonicalName, heard: chunk, score, start: i, len: aliasWords.length });
          }
        }
      }
    }
  }

  // Sort by score ascending, then greedily pick non-overlapping matches
  candidates.sort((a, b) => a.score - b.score);
  const matchedCanonicals = new Set<string>();

  for (const c of candidates) {
    if (matchedCanonicals.has(c.canonical)) continue;
    // Check no position overlap
    const positions = Array.from({ length: c.len }, (_, i) => c.start + i);
    if (positions.some(p => usedPositions.has(p))) continue;

    matchedCanonicals.add(c.canonical);
    positions.forEach(p => usedPositions.add(p));
    results.push({ matched: c.canonical, heard: c.heard });
  }

  return results;
}

// =========================
// EXACT MATCH HELPER
// =========================
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function inputIncludes(alias: string, normalizedInput: string, originalInput: string): boolean {
  if (/[\u0600-\u06FF]/.test(alias)) return originalInput.includes(alias);
  const pattern = new RegExp(`(?:^|\\b)${escapeRegex(alias.toLowerCase())}(?:\\b|$)`, 'i');
  return pattern.test(normalizedInput);
}

// =========================
// LOCATION RESOLUTION
// =========================

/** City for each known area. Generic areas (DHA, Cantt, ...) have no fixed city. */
const AREA_CITY: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  const byCity: Record<string, string[]> = {
    Lahore: ['Johar Town', 'Model Town', 'DHA Lahore', 'Bahria Town Lahore', 'Gulshan-e-Ravi', 'Iqbal Town', 'Faisal Town',
      'Wapda Town', 'Township', 'Cantt Lahore', 'Allama Iqbal Town', 'Askari Lahore', 'Thokar Niaz Baig', 'Mall Road Lahore',
      'Anarkali', 'Saddar Lahore', 'Gulberg', 'Cavalry Ground', 'Garden Town', 'Shadman'],
    Karachi: ['Clifton', 'DHA Karachi', 'Bahria Town Karachi', 'PECHS', 'Gulshan-e-Iqbal', 'North Nazimabad', 'Nazimabad',
      'Korangi', 'Landhi', 'Malir', 'Saddar Karachi', 'Orangi Town', 'Liaquatabad', 'Federal B Area', 'Surjani Town',
      'Scheme 33', 'Gulistan-e-Jauhar'],
    Islamabad: ['F-6', 'F-7', 'F-8', 'F-10', 'F-11', 'G-9', 'G-10', 'G-11', 'G-13', 'G-14', 'E-7', 'I-8', 'I-10',
      'Blue Area', 'Bahria Town Islamabad', 'DHA Islamabad', 'Bani Gala', 'PWD', 'Soan Garden', 'Bhara Kahu', 'Tarnol',
      'Chak Shahzad', 'Ghauri Town'],
    Rawalpindi: ['Saddar Rawalpindi', 'Cantt Rawalpindi', 'Bahria Town Rawalpindi', 'DHA Rawalpindi', 'Satellite Town',
      'Chakri Road', 'Adiala Road', 'Rawat'],
    Faisalabad: ['Peoples Colony', 'Ghulam Muhammad Abad', 'Jinnah Colony', 'Susan Road', 'Satiana Road'],
    Multan: ['Cantt Multan', 'Shah Rukn-e-Alam', 'Gulgasht Colony', 'DHA Multan'],
    Gujranwala: ['Model Town Gujranwala', 'Peoples Colony Gujranwala'],
    Peshawar: ['Hayatabad', 'University Town', 'Cantt Peshawar', 'Saddar Peshawar'],
    Quetta: ['Satellite Town Quetta', 'Cantt Quetta', 'Jinnah Town'],
    Hyderabad: ['Latifabad', 'Qasimabad'],
  };
  for (const [c, areas] of Object.entries(byCity)) for (const a of areas) map[a] = c;
  return map;
})();

export function getCityForArea(area: string | null): string | null {
  return area ? AREA_CITY[area] ?? null : null;
}

/** City aliases that are also everyday words. Only accepted with "mein", "city", "shehar" etc. after them. */
const AMBIGUOUS_CITY_ALIASES = new Set(['tank', 'topi', 'bagh', 'mithi', 'wah', 'moro', 'hala', 'karak']);
const CITY_CONTEXT_AFTER = /^\s*(?:mein|me|main|city|shehar|shahar|district|se|ke|ki|ka|cantt|$|,)/i;

/** Common Roman Urdu / English words that must never be fuzzy-matched to a place. */
const NON_PLACE_WORDS = new Set([
  'wala', 'wali', 'wale', 'mujhe', 'humein', 'chahiye', 'chahye', 'morning', 'subah', 'shaam', 'kal', 'aaj', 'parso',
  'abhi', 'raha', 'rahi', 'hai', 'hain', 'kaam', 'kharab', 'kharaab', 'theek', 'karna', 'karwana', 'karwani', 'budget',
  'nahi', 'bilkul', 'jaldi', 'please', 'tak', 'dono', 'aur', 'bhej', 'dein', 'need', 'needed', 'house', 'home', 'cooling',
  'looking', 'tomorrow', 'today', 'evening', 'urgent', 'service', 'repair', 'leak', 'pani', 'bijli', 'masla',
]);

function findAliasPositions(alias: string, normalizedInput: string, originalInput: string): number[] {
  const hay = /[\u0600-\u06FF]/.test(alias) ? originalInput : normalizedInput;
  const pat = /[\u0600-\u06FF]/.test(alias)
    ? new RegExp(escapeRegex(alias), 'g')
    : new RegExp(`(?:^|\\b)${escapeRegex(alias.toLowerCase())}(?:\\b|$)`, 'gi');
  const out: number[] = [];
  let m: RegExpExecArray | null;
  while ((m = pat.exec(hay)) !== null) {
    out.push(m.index + m[0].length);
    if (m[0].length === 0) pat.lastIndex++;
  }
  return out;
}

function findExactCity(normalizedInput: string, originalInput: string): string | null {
  let best: { name: string; len: number } | null = null;
  for (const [cityKey, aliases] of Object.entries(cityAliases)) {
    for (const alias of aliases) {
      const ends = findAliasPositions(alias, normalizedInput, originalInput);
      if (ends.length === 0) continue;
      if (AMBIGUOUS_CITY_ALIASES.has(alias.toLowerCase())) {
        const hay = /[\u0600-\u06FF]/.test(alias) ? originalInput : normalizedInput;
        if (!ends.some((e) => CITY_CONTEXT_AFTER.test(hay.slice(e)))) continue;
      }
      if (!best || alias.length > best.len) best = { name: cityKey.replace(/_/g, ' '), len: alias.length };
    }
  }
  return best?.name ?? null;
}

function findExactAreas(normalizedInput: string, originalInput: string): Array<{ name: string; len: number }> {
  const found: Array<{ name: string; len: number }> = [];
  for (const [areaName, aliases] of Object.entries(areaAliases)) {
    let bestLen = 0;
    for (const alias of aliases) {
      if (findAliasPositions(alias, normalizedInput, originalInput).length > 0) bestLen = Math.max(bestLen, alias.length);
    }
    if (bestLen > 0) found.push({ name: areaName, len: bestLen });
  }
  return found.sort((a, b) => b.len - a.len);
}

/** Turns a generic area ("DHA", "Cantt") into the city's own one ("DHA Karachi") when it exists. */
function localizeArea(area: string, city: string | null): string {
  if (!city) return area;
  const base = AREA_CITY[area] ? area.replace(new RegExp(`\\s+${escapeRegex(AREA_CITY[area])}$`), '') : area;
  const candidate = `${base} ${city}`;
  if (areaAliases[candidate]) return candidate;
  return area;
}

function fuzzyFind(
  normalizedInput: string,
  dict: Record<string, string[]>
): { matched: string; heard: string } | null {
  const filtered = normalizedInput
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9-]/g, ''))
    .filter((w) => w.length >= 5 && !NON_PLACE_WORDS.has(w) && !LOCATION_STOPWORDS.has(w))
    .join(' ');
  if (!filtered) return null;
  const result = fuzzyLookup(filtered, dict);
  if (!result) return null;
  const aliasHit = (dict[result.matched] || []).some(
    (a) => levenshtein(phoneticNormalize(result.heard), phoneticNormalize(a)) <= 1
  );
  return aliasHit ? result : null;
}

function resolveLocation(
  normalizedInput: string,
  originalInput: string,
  isUrduScript: boolean,
  options: ExtractIntentOptions
): {
  city: string | null;
  area: string | null;
  cityFuzzyMatched: boolean;
  cityHeard: string | null;
  areaFuzzyMatched: boolean;
  areaHeard: string | null;
} {
  let city: string | null = null;
  let area: string | null = null;
  let cityFuzzyMatched = false;
  let cityHeard: string | null = null;
  let areaFuzzyMatched = false;
  let areaHeard: string | null = null;

  if (options.expectingField !== 'area') {
    city = findExactCity(normalizedInput, originalInput);
  }

  // Areas: prefer one in the detected city, then the longest alias.
  const areas = findExactAreas(normalizedInput, originalInput);
  if (areas.length > 0) {
    const knownCity = city || options.knownCity || null;
    const inCity = knownCity ? areas.find((a) => AREA_CITY[a.name] === knownCity) : undefined;
    area = (inCity || areas[0]).name;
  }

  // Fuzzy matches (misspellings) only when nothing exact was found.
  if (!city && !isUrduScript && options.expectingField !== 'area') {
    const cityDict: Record<string, string[]> = {};
    for (const [k, v] of Object.entries(cityAliases)) cityDict[k.replace(/_/g, ' ')] = v;
    const r = fuzzyFind(normalizedInput, cityDict);
    if (r) {
      city = r.matched;
      cityFuzzyMatched = true;
      cityHeard = r.heard;
    }
  }
  if (!area && !isUrduScript && options.expectingField !== 'city') {
    const r = fuzzyFind(normalizedInput, areaAliases);
    if (r) {
      area = r.matched;
      areaFuzzyMatched = true;
      areaHeard = r.heard;
    }
  }

  // The app asked "which city?" / "which area?": accept the reply as typed.
  if (!city && options.expectingField === 'city') {
    const cleaned = cleanLocationCandidate(originalInput, isUrduScript);
    if (cleaned.length >= 2 && !/^\d+$/.test(cleaned)) {
      const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        area = area || toTitleCase(parts[0]);
        city = toTitleCase(parts[parts.length - 1]);
      } else if (parts.length === 1) {
        city = isUrduScript ? parts[0] : toTitleCase(parts[0]);
      }
    }
  }
  if (!area && options.expectingField === 'area') {
    let fallback = originalInput;
    const effectiveCity = city || options.knownCity || null;
    if (effectiveCity && !isUrduScript) fallback = fallback.replace(new RegExp(escapeRegex(effectiveCity), 'gi'), ' ');
    const cleaned = cleanLocationCandidate(fallback, isUrduScript);
    const trimmed = cleaned || originalInput.replace(/[^\u0600-\u06FFa-zA-Z0-9\s,-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (trimmed.length >= 2 && trimmed.length <= 60) {
      area = isUrduScript || /^[A-Z0-9-]+$/.test(trimmed) ? trimmed : toTitleCase(trimmed);
    }
  }

  // Work out the city from a known area (G-13 -> Islamabad), or localize a generic area.
  if (area) {
    if (!city && !options.knownCity && AREA_CITY[area]) city = AREA_CITY[area];
    area = localizeArea(area, city || options.knownCity || null);
  }

  return { city, area, cityFuzzyMatched, cityHeard, areaFuzzyMatched, areaHeard };
}

export interface ExtractIntentOptions {
  expectingField?: 'service' | 'city' | 'area';
  knownCity?: string | null;
}

const SERVICE_STRIP_REGEX = /\b(ac repair|air conditioner|plumber|electrician|carpenter|painter|tutor|teacher|beautician|generator mechanic|generator|maid|cook|chef|laundry|washing machine|fridge repair|fridge|refrigerator|microwave|oven|geyser|water dispenser|car mechanic|bike mechanic|puncture|tyre|nurse|physiotherapist|doctor|cctv|networking|wifi|router|phone repair|mobile repair|computer repair|laptop repair|pest control|fumigation|termite|mosquito|mason|tiler|welder|false ceiling|waterproofing|deep cleaning|gardener|driver|security guard|car wash|caretaker|lab test|solar installation|solar panel|interior designer|tv repair|iron repair|dishwasher|service|repair|fix|chahiye|chahye|need|want|looking for|find|urgent|asap|please|plz|bhai|ustad|kaam|kharab|kharaab)\b/gi;

function toTitleCase(str: string): string {
  return str
    .trim()
    .replace(/\s+/g, ' ')
    .split(' ')
    .map((w) => (w.length > 0 ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
    .join(' ');
}

function cleanLocationCandidate(raw: string, isUrduScript: boolean): string {
  if (isUrduScript) {
    return raw
      .replace(/پلمبر|الیکٹریشن|اے سی|کارپینٹر|پینٹر|استاد|ٹیوشن|بیوٹیشن|نل|بجلی|لیک|پائپ|ٹھنڈا|مستری|فریج|واشنگ مشین|مکینک|نرس|ڈاکٹر|سی سی ٹی وی|کیڑے|صفائی|ماسی|باورچی|لانڈری|ٹائل|ویلڈر|راج مستری|موبائل|کمپیوٹر|سولر|جنریٹر/g, '')
      .replace(/میں|کے|کی|کا|سے|پر|کو|ہے|ہیں|چاہیے|مجھے|ہمیں|فوری|ابھی|براہ|کرم|شہر|قصبہ|گاؤں|علاقہ/g, '')
      .replace(/[^\u0600-\u06FFa-zA-Z0-9\s,-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return raw
    .replace(SERVICE_STRIP_REGEX, ' ')
    .replace(/\b(i|we|am|from|located|live|living|in|at|near|to|for|the|a|an|my|our|city|town|village|area|place|location|shehar|qasba|jagah|mein|me|ke|ka|ki|par|pe)\b/gi, ' ')
    .replace(/[^a-zA-Z0-9\s,-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// =========================
// BUDGET, TIME & CONFIDENCE HELPERS
// =========================
function getPktDateOffset(daysOffset: number): string {
  const pktNow = new Date(Date.now() + 5 * 60 * 60 * 1000 + daysOffset * 86400000);
  return pktNow.toISOString().split('T')[0];
}

function extractBudgetAndPriceSensitivity(input: string): {
  priceSensitivity: 'high' | 'medium' | 'low';
  budgetLimitPkr: number | null;
} {
  const lower = input.toLowerCase();
  let budgetLimitPkr: number | null = null;

  // "3,000" -> "3000"
  const text = input.replace(/(\d),(\d{3})\b/g, '$1$2');
  const numPatterns = [
    /(?:under|below|max|upto|up to|budget|rs\.?|pkr)\s*(?:of|is|hai|:)?\s*(\d{3,6})/i,
    /(\d{3,6})\s*(?:rs|pkr|rupees|rupay|tak|se kam|ke andar|budget|ka budget|روپے)/i,
  ];
  for (const pat of numPatterns) {
    const m = text.match(pat);
    if (m && m[1]) {
      const val = parseInt(m[1], 10);
      if (val >= 200 && val <= 100000) {
        budgetLimitPkr = val;
        break;
      }
    }
  }

  const highSensitivityPattern =
    /\b(sasta|sasti|cheap|cheaper|cheapest|affordable|low budget|tight budget|budget zyada nahi|zyada budget nahi|kam budget|kam pais|paisay kam|low cost|budget friendly)\b/i;
  const urduHighSensitivity = /کم بجٹ|سستا|سستی|زیادہ پیسے نہیں|بجٹ زیادہ نہیں/;

  const mediumSensitivityPattern = /\b(reasonable|munasib|munaasib|normal rate|fair price)\b/i;
  const urduMediumSensitivity = /مناسب/;

  if (budgetLimitPkr !== null || highSensitivityPattern.test(lower) || urduHighSensitivity.test(input)) {
    return { priceSensitivity: 'high', budgetLimitPkr };
  }
  if (mediumSensitivityPattern.test(lower) || urduMediumSensitivity.test(input)) {
    return { priceSensitivity: 'medium', budgetLimitPkr };
  }
  return { priceSensitivity: 'low', budgetLimitPkr };
}

function extractPreferredDateTime(input: string): {
  preferredDate: string | null;
  preferredDateLabel: string | null;
  preferredTimeWindow: 'morning' | 'afternoon' | 'evening' | 'night' | 'asap' | null;
  preferredSlot: string | null;
} {
  const lower = input.toLowerCase();
  let preferredDate: string | null = null;
  let preferredDateLabel: string | null = null;

  if (/\b(parso|day after tomorrow)\b/i.test(lower) || /پرسوں/.test(input)) {
    preferredDate = getPktDateOffset(2);
    preferredDateLabel = 'Day After Tomorrow';
  } else if (/\b(kal|tomorrow|aglay din)\b/i.test(lower) || /کل/.test(input)) {
    preferredDate = getPktDateOffset(1);
    preferredDateLabel = 'Tomorrow';
  } else if (/\b(aaj|today|abhi|now|foran)\b/i.test(lower) || /آج|ابھی|فوری/.test(input)) {
    preferredDate = getPktDateOffset(0);
    preferredDateLabel = 'Today';
  }

  let preferredTimeWindow: 'morning' | 'afternoon' | 'evening' | 'night' | 'asap' | null = null;
  let preferredSlot: string | null = null;

  const explicitTime = input.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje|bajay)\b/i);
  if (explicitTime) {
    let hour = parseInt(explicitTime[1], 10);
    const mins = explicitTime[2] ? parseInt(explicitTime[2], 10) : 0;
    const meridiem = explicitTime[3].toLowerCase();
    if (meridiem === 'pm' && hour < 12) hour += 12;
    if (meridiem === 'am' && hour === 12) hour = 0;
    if (meridiem.startsWith('baj') && hour >= 1 && hour <= 7) hour += 12;
    if (hour >= 0 && hour <= 23) {
      preferredSlot = `${String(hour).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
      preferredTimeWindow =
        hour < 12 ? 'morning' : hour < 16 ? 'afternoon' : hour < 20 ? 'evening' : 'night';
    }
  }

  if (!preferredTimeWindow) {
    if (/\b(subah|subha|morning|fajr)\b/i.test(lower) || /صبح/.test(input)) {
      preferredTimeWindow = 'morning';
      preferredSlot = '10:00';
    } else if (/\b(dopehar|afternoon|noon|zuhr)\b/i.test(lower) || /دوپہر/.test(input)) {
      preferredTimeWindow = 'afternoon';
      preferredSlot = '14:00';
    } else if (/\b(shaam|sham|evening|maghrib)\b/i.test(lower) || /شام/.test(input)) {
      preferredTimeWindow = 'evening';
      preferredSlot = '18:00';
    } else if (/\b(raat|night|tonight)\b/i.test(lower) || /رات/.test(input)) {
      preferredTimeWindow = 'night';
      preferredSlot = '20:00';
    } else if (/\b(abhi|urgent|asap|immediately|foran|emergency)\b/i.test(lower) || /ابھی|فوری|ایمرجنسی/.test(input)) {
      preferredTimeWindow = 'asap';
    }
  }

  return { preferredDate, preferredDateLabel, preferredTimeWindow, preferredSlot };
}

function extractUrgency(input: string): 'high' | 'normal' {
  const lower = input.toLowerCase();
  if (
    /\b(urgent|emergency|foran|abhi|asap|immediately|bilkul kaam nahi|band hai|short circuit|burst|sparking|flood)\b/i.test(lower) ||
    /فوری|ایمرجنسی|ابھی|بالکل کام نہیں/.test(input)
  ) {
    return 'high';
  }
  return 'normal';
}

// =========================
// MAIN: extractIntent
// =========================
export function extractIntent(input: string, options: ExtractIntentOptions = {}) {
  const normalizedInput = input.toLowerCase();
  const originalInput = input;
  const isUrduScript = /[\u0600-\u06FF]/.test(input);

  let serviceTypes: string[] = [];
  let city: string | null = null;
  let area: string | null = null;

  const check = (alias: string) => inputIncludes(alias, normalizedInput, originalInput);

  // Fuzzy metadata — all three categories now tracked in parallel
  let cityFuzzyMatched = false;
  let cityHeard: string | null = null;

  let areaFuzzyMatched = false;
  let areaHeard: string | null = null;

  // For services we may have multiple fuzzy corrections
  let serviceFuzzyMatched = false;
  const serviceFuzzyHints: Array<{ heard: string; corrected: string }> = [];

  // ─────────────────────────────────────────
  // SERVICE — Step 1 & 2 FIRST so we know what words are services
  // ─────────────────────────────────────────
  if (options.expectingField !== 'city' && options.expectingField !== 'area') {
    for (const [service, aliases] of Object.entries(serviceAliases)) {
      for (const alias of aliases) {
        if (check(alias)) {
          if (!serviceTypes.includes(service)) serviceTypes.push(service);
        }
      }
    }

    // Fuzzy (misspelling) matching only when no service was named exactly,
    // so "pani" or "cooling" can't add a second, made-up service.
    if (!isUrduScript && serviceTypes.length === 0) {
      const alreadyExact = new Set(serviceTypes);
      const fuzzyResults = fuzzyLookupAll(normalizedInput, serviceAliases, alreadyExact);
      for (const { matched, heard } of fuzzyResults) {
        if (!serviceTypes.includes(matched)) {
          serviceTypes.push(matched);
          serviceFuzzyMatched = true;
          serviceFuzzyHints.push({ heard, corrected: matched });
        }
      }
    }
  }

  // ─────────────────────────────────────────
  // LOCATION — only accept places from the known city/area lists.
  // Free text is accepted only when the app has just asked for a city or area.
  // ─────────────────────────────────────────
  const loc = resolveLocation(normalizedInput, originalInput, isUrduScript, options);
  city = loc.city;
  area = loc.area;
  cityFuzzyMatched = loc.cityFuzzyMatched;
  cityHeard = loc.cityHeard;
  areaFuzzyMatched = loc.areaFuzzyMatched;
  areaHeard = loc.areaHeard;

  // ─────────────────────────────────────────
  // LANGUAGE DETECTION
  // ─────────────────────────────────────────
  let detectedLanguage = 'english';
  if (isUrduScript) {
    detectedLanguage = 'urdu';
  } else if (/\b(chahiye|karna|masla|sasta|pani|bijli|teacher|shehar|mein)\b/i.test(input)) {
    detectedLanguage = 'roman_urdu';
  }

  // ─────────────────────────────────────────
  // FALLBACK PLACEHOLDERS
  // ─────────────────────────────────────────
  const fallbacks = {
    service: detectedLanguage === 'urdu' ? '[سروس درج کریں]' : '[Specify Service]',
    city:    detectedLanguage === 'urdu' ? '[شہر درج کریں]'  : '[Specify City]',
    area:    detectedLanguage === 'urdu' ? '[علاقہ درج کریں]': '[Specify Area]',
  };

  // ─────────────────────────────────────────
  // BUDGET, TIME, URGENCY & CONFIDENCE
  // ─────────────────────────────────────────
  const { priceSensitivity, budgetLimitPkr } = extractBudgetAndPriceSensitivity(originalInput);
  const { preferredDate, preferredDateLabel, preferredTimeWindow, preferredSlot } =
    extractPreferredDateTime(originalInput);
  const urgency = extractUrgency(originalInput);

  let confidence = 0;
  if (serviceTypes.length > 0) {
    confidence += serviceFuzzyMatched ? 25 : 40;
  }
  if (city) {
    confidence += cityFuzzyMatched ? 20 : 30;
  }
  if (area) {
    confidence += areaFuzzyMatched ? 20 : 30;
  }
  if (serviceFuzzyHints.length > 1) {
    confidence = Math.max(0, confidence - 5 * (serviceFuzzyHints.length - 1));
  }
  confidence = Math.min(100, Math.max(0, confidence));

  const confidenceLevel: 'high' | 'medium' | 'low' =
    confidence >= 80 ? 'high' : confidence >= 55 ? 'medium' : 'low';

  const hasFuzzy = serviceFuzzyMatched || cityFuzzyMatched || areaFuzzyMatched;
  const needsConfirmation = confidence < 75 || (hasFuzzy && serviceTypes.length > 0);

  let confirmationQuestion: string | null = null;
  if (needsConfirmation) {
    if (serviceTypes.length > 0) {
      confirmationQuestion = i18nResponses[detectedLanguage as keyof typeof i18nResponses].confirmService(
        serviceTypes[0]
      );
    } else {
      confirmationQuestion = i18nResponses[detectedLanguage as keyof typeof i18nResponses].askService;
    }
  }

  return {
    // Core fields (unchanged contract)
    serviceType:  serviceTypes.length > 0 ? serviceTypes[0] : fallbacks.service,
    serviceTypes: serviceTypes.length > 0 ? serviceTypes    : [fallbacks.service],
    city:         city  || fallbacks.city,
    area:         area  || fallbacks.area,
    detectedLanguage,
    isComplete:   !!(serviceTypes.length > 0 && city && area),

    // Phase 1 Challenge 2 fields: confidence, budget/price sensitivity, preferred date/time, urgency
    confidence,
    confidenceLevel,
    needsConfirmation,
    confirmationQuestion,
    priceSensitivity,
    budgetLimitPkr,
    preferredDate,
    preferredDateLabel,
    preferredTimeWindow,
    preferredSlot,
    urgency,

    // Fuzzy match metadata — use in UI to show "Did you mean X?" corrections

    cityFuzzyMatched,
    cityHeard,            // e.g. "lahaur" → city becomes "Lahore"

    areaFuzzyMatched,
    areaHeard,            // e.g. "johar tawn" → area becomes "Johar Town"

    // Per-service fuzzy corrections (one entry per fuzzy-corrected service)
    serviceFuzzyMatched,
    serviceFuzzyHints,    // e.g. [{ heard: "plummer", corrected: "plumber" }, { heard: "electrishun", corrected: "electrician" }]

    // Legacy single-value kept for backwards compatibility
    serviceHeard: serviceFuzzyHints[0]?.heard ?? null,
  };
}