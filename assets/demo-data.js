// Sample catalog for demo mode only (before Firebase is connected). Prices are examples in shekels (₪).
const now = Date.now();
const day = 864e5;

export const DEMO_CATEGORIES = [
  { id: 'cams', name_ar: 'كاميرات', name_en: 'Cameras', icon: 'camera', order: 1 },
  { id: 'lens', name_ar: 'عدسات', name_en: 'Lenses', icon: 'lens', order: 2 },
  { id: 'light', name_ar: 'إضاءة', name_en: 'Lighting', icon: 'light', order: 3 },
  { id: 'audio', name_ar: 'صوتيات', name_en: 'Audio', icon: 'mic', order: 4 },
  { id: 'support', name_ar: 'حوامل وجيمبال', name_en: 'Tripods & Gimbals', icon: 'gimbal', order: 5 },
  { id: 'drones', name_ar: 'درون', name_en: 'Drones', icon: 'drone', order: 6 },
  { id: 'acc', name_ar: 'ملحقات', name_en: 'Accessories', icon: 'rig', order: 7 },
  { id: 'power', name_ar: 'بطاريات وذاكرة', name_en: 'Power & Storage', icon: 'card', order: 8 },
];

const p = (id, catId, art, brand, name_ar, name_en, price, oldPrice, extra = {}) => ({
  id, catId, brand, name_ar, name_en, price, oldPrice: oldPrice || null, images: ['svg:' + art],
  status: 'in', featured: false, visible: true, desc_ar: '', desc_en: '', specs_ar: '', specs_en: '',
  createdAt: now - Number(id.slice(1)) * day, ...extra,
});

export const DEMO_PRODUCTS = [
  p('p1', 'cams', 'camera', 'Sony', 'كاميرا سوني FX3 سينما لاين', 'Sony FX3 Cinema Line Camera', 14900, null, {
    featured: true,
    desc_ar: 'كاميرا سينمائية فل فريم بحجم صغير، مثالية لصناعة الأفلام والمحتوى. تصوير 4K حتى 120 إطار، ثبات داخلي وحساسية عالية للإضاءة المنخفضة.',
    desc_en: 'A compact full-frame cinema camera built for filmmakers and creators. 4K up to 120p, in-body stabilization and excellent low-light performance.',
    specs_ar: 'الحساس: Full Frame 12.1MP\nالفيديو: 4K حتى 120fps\nالتثبيت: داخلي 5 محاور\nالمنفذ: Sony E-mount',
    specs_en: 'Sensor: Full Frame 12.1MP\nVideo: 4K up to 120fps\nStabilization: 5-axis in-body\nMount: Sony E-mount',
  }),
  p('p2', 'cams', 'camera', 'Canon', 'كانون EOS R6 Mark II (بودي)', 'Canon EOS R6 Mark II (Body)', 8690, 9490, {
    featured: true,
    desc_ar: 'كاميرا هجينة للتصوير الفوتوغرافي والفيديو بسرعة تصوير عالية وتركيز تلقائي ذكي يتتبع الأشخاص والحيوانات.',
    desc_en: 'A hybrid camera for stills and video with fast burst shooting and intelligent autofocus that tracks people and animals.',
    specs_ar: 'الحساس: Full Frame 24.2MP\nالتصوير المتتابع: حتى 40 صورة/ث\nالفيديو: 4K 60p\nالمنفذ: Canon RF',
    specs_en: 'Sensor: Full Frame 24.2MP\nBurst: up to 40fps\nVideo: 4K 60p\nMount: Canon RF',
  }),
  p('p3', 'cams', 'camera', 'Sony', 'سوني ZV-E10 II مع عدسة 16-50', 'Sony ZV-E10 II with 16-50mm Lens', 3590, null, {
    desc_ar: 'كاميرا خفيفة لصناع المحتوى والفلوج مع شاشة قلابة وميكروفون مدمج بجودة عالية.',
    desc_en: 'A lightweight vlogging camera for creators, with a flip screen and high-quality built-in mic.',
    specs_ar: 'الحساس: APS-C 26MP\nالفيديو: 4K 60p\nالشاشة: قلابة جانبية',
    specs_en: 'Sensor: APS-C 26MP\nVideo: 4K 60p\nScreen: side flip-out',
  }),
  p('p4', 'lens', 'lens', 'Sigma', 'سيجما 24-70mm f/2.8 DG DN Art لسوني', 'Sigma 24-70mm f/2.8 DG DN Art (Sony E)', 4190, null, {
    featured: true,
    desc_ar: 'عدسة زوم احترافية بفتحة ثابتة f/2.8 وحدة عالية من الطرف للطرف، مناسبة للأعراس والبورتريه والفيديو.',
    desc_en: 'A professional constant f/2.8 zoom with edge-to-edge sharpness for weddings, portraits and video.',
    specs_ar: 'البعد البؤري: 24-70mm\nالفتحة: f/2.8 ثابتة\nالمنفذ: Sony E',
    specs_en: 'Focal length: 24-70mm\nAperture: constant f/2.8\nMount: Sony E',
  }),
  p('p5', 'lens', 'lens', 'Sony', 'عدسة سوني FE 50mm f/1.8', 'Sony FE 50mm f/1.8', 950, 1090, {
    desc_ar: 'عدسة ثابتة خفيفة بخلفية ناعمة (بوكيه) ممتازة للبورتريه والتصوير اليومي.',
    desc_en: 'A light prime with soft bokeh, great for portraits and everyday shooting.',
    specs_ar: 'البعد البؤري: 50mm\nالفتحة: f/1.8\nالوزن: 186 غرام',
    specs_en: 'Focal length: 50mm\nAperture: f/1.8\nWeight: 186 g',
  }),
  p('p6', 'light', 'light', 'Godox', 'إضاءة جودوكس SL60W LED', 'Godox SL60W LED Video Light', 520, null, {
    desc_ar: 'إضاءة LED بيضاء مستمرة بقوة 60 واط مع ريموت، مناسبة للاستوديو والتصوير الداخلي.',
    desc_en: 'A 60W continuous daylight LED with remote control, ideal for studio and indoor shoots.',
    specs_ar: 'القوة: 60W\nحرارة اللون: 5600K\nالتثبيت: Bowens',
    specs_en: 'Power: 60W\nColor temperature: 5600K\nMount: Bowens',
  }),
  p('p7', 'light', 'light', 'Aputure', 'أبيوتشر Amaran 200d S', 'Aputure Amaran 200d S', 1390, null, {
    featured: true,
    desc_ar: 'إضاءة COB قوية وهادئة مع تحكم عبر التطبيق وتأثيرات إضاءة جاهزة.',
    desc_en: 'A powerful, quiet COB light with app control and built-in lighting effects.',
    specs_ar: 'القوة: 200W\nحرارة اللون: 5600K\nالتحكم: تطبيق Sidus Link',
    specs_en: 'Power: 200W\nColor temperature: 5600K\nControl: Sidus Link app',
  }),
  p('p8', 'audio', 'mic', 'RØDE', 'ميكروفون رود VideoMic GO II', 'RØDE VideoMic GO II', 449, null, {
    desc_ar: 'ميكروفون شوتغن خفيف جداً يركب على الكاميرا أو الجوال لصوت واضح بدون بطارية.',
    desc_en: 'An ultra-light shotgun mic for camera or phone, clear sound with no battery needed.',
    specs_ar: 'النوع: شوتغن\nالتوصيل: 3.5mm و USB-C\nالوزن: 33 غرام',
    specs_en: 'Type: Shotgun\nOutputs: 3.5mm & USB-C\nWeight: 33 g',
  }),
  p('p9', 'audio', 'mic', 'DJI', 'دي جي آي Mic 2 (مرسلين + مستقبل)', 'DJI Mic 2 (2 TX + 1 RX)', 1250, 1350, {
    featured: true,
    desc_ar: 'نظام ميكروفون لاسلكي مزدوج مع تسجيل داخلي وإلغاء ضوضاء ذكي، مع علبة شحن.',
    desc_en: 'A dual wireless mic system with internal recording, smart noise cancelling and a charging case.',
    specs_ar: 'المدى: حتى 250 م\nالتسجيل الداخلي: 32-bit float\nالبطارية: حتى 18 ساعة مع العلبة',
    specs_en: 'Range: up to 250 m\nInternal recording: 32-bit float\nBattery: up to 18 h with case',
  }),
  p('p10', 'support', 'gimbal', 'DJI', 'جيمبال دي جي آي RS 4', 'DJI RS 4 Gimbal', 1990, null, {
    desc_ar: 'مثبت ثلاثي المحاور للكاميرات بدون مرآة، بتوازن سريع وتحويل للوضع العمودي.',
    desc_en: 'A 3-axis stabilizer for mirrorless cameras with quick balancing and native vertical mode.',
    specs_ar: 'الحمولة: حتى 3 كغ\nالبطارية: حتى 12 ساعة\nالوضع العمودي: مدعوم',
    specs_en: 'Payload: up to 3 kg\nBattery: up to 12 h\nVertical mode: supported',
  }),
  p('p11', 'support', 'tripod', 'Manfrotto', 'ترايبود مانفروتو 190X ألمنيوم', 'Manfrotto 190X Aluminium Tripod', 760, null, {
    desc_ar: 'حامل ثلاثي ثابت وعملي مع عمود وسطي قابل للتحويل أفقياً.',
    desc_en: 'A sturdy, practical tripod with a center column that swings horizontal.',
    specs_ar: 'أقصى ارتفاع: 160 سم\nالحمولة: 7 كغ\nالمادة: ألمنيوم',
    specs_en: 'Max height: 160 cm\nPayload: 7 kg\nMaterial: Aluminium',
  }),
  p('p12', 'drones', 'drone', 'DJI', 'درون دي جي آي Mini 4 Pro (Fly More)', 'DJI Mini 4 Pro (Fly More Combo)', 4190, 4450, {
    featured: true,
    desc_ar: 'درون خفيف تحت 249 غرام بتصوير 4K HDR واستشعار عوائق من كل الاتجاهات.',
    desc_en: 'A sub-249 g drone with 4K HDR video and omnidirectional obstacle sensing.',
    specs_ar: 'الوزن: أقل من 249 غرام\nالفيديو: 4K 60fps HDR\nزمن الطيران: حتى 34 دقيقة',
    specs_en: 'Weight: under 249 g\nVideo: 4K 60fps HDR\nFlight time: up to 34 min',
  }),
  p('p13', 'acc', 'rig', 'SmallRig', 'كيج سمول ريج 5823 لـ Sony FX3/FX30', 'SmallRig 5823 Cage Kit for Sony FX3 / FX30', 1100, null, {
    desc_ar: 'طقم كيج متكامل مع مقبض علوي وقاعدة V-Mount وكلامب HDMI وواقي شاشة.',
    desc_en: 'A complete cage kit with top handle, V-mount plate, HDMI clamp and screen protector.',
    specs_ar: 'متوافق مع: Sony FX3 و FX30\nالمادة: ألمنيوم\nيشمل: مقبض علوي، قاعدة V-Mount، كلامب HDMI',
    specs_en: 'Compatible with: Sony FX3 & FX30\nMaterial: Aluminium\nIncludes: top handle, V-mount plate, HDMI clamp',
  }),
  p('p14', 'power', 'card', 'SanDisk', 'كرت ذاكرة سانديسك Extreme PRO 128GB', 'SanDisk Extreme PRO 128GB SDXC', 135, null, {
    desc_ar: 'كرت سريع لتصوير الفيديو 4K والتصوير المتتابع بدون تقطيع.',
    desc_en: 'A fast card for 4K video and burst shooting without dropped frames.',
    specs_ar: 'السعة: 128GB\nسرعة القراءة: حتى 200MB/s\nالفئة: V30 / U3',
    specs_en: 'Capacity: 128GB\nRead speed: up to 200MB/s\nClass: V30 / U3',
  }),
  p('p15', 'power', 'battery', 'Sony', 'بطارية سوني NP-FZ100', 'Sony NP-FZ100 Battery', 310, null, {
    status: 'order',
    desc_ar: 'بطارية أصلية عالية السعة لكاميرات سوني ألفا و FX3.',
    desc_en: 'A genuine high-capacity battery for Sony Alpha cameras and the FX3.',
    specs_ar: 'السعة: 2280mAh\nالتوافق: سلسلة Sony Alpha و FX3',
    specs_en: 'Capacity: 2280mAh\nCompatibility: Sony Alpha series & FX3',
  }),
  p('p16', 'light', 'light', 'Godox', 'فلاش جودوكس V1 للكانون', 'Godox V1 Round Head Flash (Canon)', 820, null, {
    status: 'out',
    desc_ar: 'فلاش برأس دائري يعطي إضاءة ناعمة وطبيعية مع بطارية ليثيوم.',
    desc_en: 'A round-head flash for soft, natural light, powered by a lithium battery.',
    specs_ar: 'الرقم الدليلي: 76\nالبطارية: ليثيوم 2600mAh\nالتوافق: Canon TTL',
    specs_en: 'Guide number: 76\nBattery: 2600mAh lithium\nCompatibility: Canon TTL',
  }),
];

export const DEMO_SETTINGS = {
  hours_ar: 'السبت – الخميس، 10 ص – 9 م', hours_en: 'Sat – Thu, 10 am – 9 pm',
};
