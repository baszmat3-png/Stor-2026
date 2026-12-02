// منتجات المتجر. الصور في مجلد images (اسم الصورة p-رقم المنتج.jpg)
window.CATEGORIES = [
  { id: "elec",     name: "الإلكترونيات" },
  { id: "kitchen",  name: "المطبخ" },
  { id: "home",     name: "الأجهزة المنزلية" },
  { id: "hair",     name: "العناية بالشعر" },
  { id: "laser",    name: "أجهزة الليزر" },
  { id: "bags",     name: "حقائب اللابتوب" },
  { id: "lighting", name: "الإضاءة" },
  { id: "care",     name: "العناية والتدليك" },
  { id: "sport",    name: "الرياضة واللياقة" },
  { id: "car",      name: "مستلزمات السيارات" }
];

window.PRODUCTS = [
  { id: 36382, cat: "elec", name: "سماعة أذن سلكية ANKER NV04 بصوت جهير قوي", price: 10000, old: 20000, brand: "Anker", img: "images/p-36382.jpg" },
  { id: 36386, cat: "elec", name: "سماعة أذن Soundcore NV05 بصوت ديناميكي", price: 11000, old: 22000, brand: "Soundcore", img: "images/p-36386.jpg" },
  { id: 36338, cat: "elec", name: "كيبل ZIRUIMAX Z-CB103 USB إلى Type-C", price: 11000, old: 22000, brand: "Ziruimax" },
  { id: 90003, cat: "bags", name: "حقيبة لابتوب أنيقة أزرق رخامي بحماية فائقة", price: 12500, old: 25000, brand: "مكازان بغداد", img: "images/p-90003.jpg" },
  { id: 90004, cat: "bags", name: "حافظة لابتوب أنيقة بحماية يومية وتصميم عملي أزرق", price: 17500, old: 35000, brand: "مكازان بغداد", img: "images/p-90004.jpg" },
  { id: 90001, cat: "kitchen", name: "طقم ملقط Buffaloes سيليكون وصينية قلاية", price: 7500, old: 15000, brand: "Buffaloes", img: "images/p-90001.jpg" },
  { id: 90007, cat: "kitchen", name: "جدر متعدد المهام RED SOLUTION سعة 5 لتر", price: 61000, old: 122000, brand: "RED Solution", img: "images/p-90007.jpg" },
  { id: 90008, cat: "kitchen", name: "ملعقة طبخ Junyobee سيليكون برتقالي بمقبض", price: 3500, old: 7000, brand: "Junyobee", img: "images/p-90008.jpg" },
  { id: 36352, cat: "kitchen", name: "صينية خبز Figmint غير لاصقة رمادية 39×53 سم", price: 25000, old: 50000, brand: "Figmint" },
  { id: 36349, cat: "kitchen", name: "طقم مطارة حرارية Vacuum Flask Set مع أكواب", price: 16000, old: 32000, brand: "Vacuum" },
  { id: 36342, cat: "kitchen", name: "قالب كيك Ninja Foodi NeverStick دائري 28 سم", price: 44500, old: 89000, brand: "Ninja" },
  { id: 36335, cat: "kitchen", name: "مقلاة Schulte-Ufer Pontos ألمانية واسعة 34×25 سم", price: 70000, old: 140000, brand: "Schulte-Ufer" },
  { id: 36332, cat: "kitchen", name: "سكين 20 سم XKidware 65571 مسننة", price: 17000, old: 34000, brand: "XKidware" },
  { id: 90009, cat: "home", name: "محمص خبز رقمي بشاشة LED وتحكم لمس 900 واط", price: 44000, old: 88000, brand: "مكازان بغداد", img: "images/p-90009.jpg" },
  { id: 90010, cat: "home", name: "سلاقة بيض كهربائية بالبخار سونيفير 6 بيضات ستانلس", price: 26000, old: 52000, brand: "Sonifer", img: "images/p-90010.jpg" },
  { id: 90002, cat: "home", name: "تلبيسة مقعد حمام عالمية ناعمة ومريحة لجميع", price: 8000, old: 16000, brand: "مكازان بغداد", img: "images/p-90002.jpg" },
  { id: 90005, cat: "hair", name: "جهاز SALONIA ثنائي الاتجاه لإطلالات شعر جذابة", price: 55000, old: 110000, brand: "Salonia", img: "images/p-90005.jpg" },
  { id: 90006, cat: "hair", name: "مكواة تمويج الشعر Keratin 3D PRO بحجم 25", price: 26000, old: 52000, brand: "Keratin 3D", img: "images/p-90006.jpg" },
  { id: 90013, cat: "laser", name: "جهاز SALLOOT TRINITY i15 Pro لإزالة الشعر شمباني", price: 750000, old: 1500000, brand: "Salloot", img: "images/p-90013.jpg" },
  { id: 90014, cat: "laser", name: "جهاز SALLOOT TRINITY i15 Pro لإزالة الشعر ماروني", price: 750000, old: 1500000, brand: "Salloot", img: "images/p-90014.jpg" },
  { id: 36378, cat: "lighting", name: "مصباح MARADO EDAC40W أبيض نقي 40 واط", price: 6000, old: 12000, brand: "Marado", img: "images/p-36378.jpg" },
  { id: 36374, cat: "lighting", name: "مصباح MARADO EDAC60W أبيض نقي 60 واط", price: 8000, old: 16000, brand: "Marado", img: "images/p-36374.jpg" },
  { id: 32477, cat: "lighting", name: "إضاءة حلقة RGB احترافية 10 بوصات مع حامل ثلاثي", price: 25000, old: 50000, brand: "Ring Light" },
  { id: 36346, cat: "care", name: "جهاز BHAARME EMS لتحفيز عضلات القدمين", price: 24000, old: 48000, brand: "Bhaarme" },
  { id: 31057, cat: "care", name: "مسدس تدليك DDVWU للعضلات متعدد الرؤوس", price: 105000, old: 210000, brand: "DDVWU" },
  { id: 90011, cat: "sport", name: "حبل قفز أطفال رياضي مرح قابل للتعديل وردي", price: 10000, old: 20000, brand: "مكازان بغداد", img: "images/p-90011.jpg" },
  { id: 90012, cat: "sport", name: "دراجة تمارين للذراعين والساقين للرجال والنساء", price: 55000, old: 110000, brand: "مكازان بغداد", img: "images/p-90012.jpg" },
  { id: 33687, cat: "car", name: "منفاخ إطارات لاسلكي ذكي 150 PSI شاشة رقمية", price: 44000, old: 88000, brand: "Smart Air" },
  { id: 33690, cat: "car", name: "منفاخ إطارات لاسلكي AMPBANK AT003 ببطارية 6000mAh", price: 36000, old: 72000, brand: "Ampbank", img: "images/p-33690.jpg" },
  { id: 35190, cat: "car", name: "منظم مقاعد سيارة للأطفال بتصميم أسد", price: 11000, old: 22000, brand: "Lion Kids", img: "images/p-35190.jpg" }
];

window.BANNERS = [
  { id: "hero",  cls: "b-dark",  t: "كل ما يحتاجه بيتك", s: "أجهزة المطبخ والإلكترونيات والإضاءة", cat: "kitchen" },
  { id: "audio", cls: "b-gold",  t: "تقنيات صوتية", s: "سماعات بصوت نقي وتصميم أنيق", cat: "elec" },
  { id: "light", cls: "b-cream",  t: "إضاءة ذكية", s: "مصابيح وإضاءة احترافية", cat: "lighting" },
  { id: "car",   cls: "b-cream",  t: "مستلزمات السيارات", s: "منتجات لراحة سيارتك كل يوم", cat: "car" },
  { id: "care",  cls: "b-dark",  t: "العناية والتدليك", s: "راحة بعد يوم طويل", cat: "care" },
  { id: "wide",  cls: "b-gold",  t: "عروض المطبخ", s: "أدوات وأواني بأسعار واضحة", cat: "kitchen" }
];
window.ICON_PATHS = {
  kitchen: '<path d="M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6v-3zM8 6c0-1.5 1.5-1.5 1.5-3M12 6c0-1.5 1.5-1.5 1.5-3M16 6c0-1.5 1.5-1.5 1.5-3"/>',
  elec: '<path d="M6 14v-2a6 6 0 0 1 12 0v2M4 14h3v5H4zM17 14h3v5h-3z"/>',
  lighting: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  hair: '<path d="M5 15c0-6 4-10 9-10M5 15l4 4M9 11l3 3M13 7l3 3M3 18l3 3"/>',
  home: '<path d="M4 11l8-7 8 7v8H4zM10 19v-5h4v5"/>',
  sport: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
  laser: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/><circle cx="12" cy="12" r="2"/>',
  bags: '<path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16"/>',
  care: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
  car: '<path d="M4 16v-4l2-5h12l2 5v4M4 16h16M4 16v2h3v-2M17 16v2h3v-2M7 12h10"/>'
};
