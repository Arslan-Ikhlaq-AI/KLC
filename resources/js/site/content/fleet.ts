import type { Locale } from '@/site/i18n';

type Localized<T> = Record<Locale, T>;

export type FleetGroup = 'lifting' | 'earthmoving' | 'handling' | 'transport';

export type FleetItem = {
    slug: string;
    group: FleetGroup;
    image: string;
    /** Typical class range for the category. Indicative, not a stock list. */
    range: Localized<string>;
    name: Localized<string>;
    tagline: Localized<string>;
    body: Localized<string>;
    uses: Localized<string[]>;
    specs: Localized<[string, string][]>;
};

export const fleetGroups: Record<FleetGroup, Localized<string>> = {
    lifting: { en: 'Lifting', ar: 'الرفع' },
    earthmoving: { en: 'Earthmoving', ar: 'أعمال الحفر والتسوية' },
    handling: { en: 'Material handling', ar: 'مناولة المواد' },
    transport: { en: 'Transport', ar: 'النقل' },
};

export const fleet: FleetItem[] = [
    {
        slug: 'mobile-cranes',
        group: 'lifting',
        image: 'mobile-cranes',
        range: { en: '50 – 1,000 t', ar: '50 – 1000 طن' },
        name: { en: 'Mobile Cranes', ar: 'الرافعات المتحركة' },
        tagline: {
            en: 'Road-legal reach for the lifts that cannot wait.',
            ar: 'مدى رفع يصل إلى موقعك على الطريق، للمهام التي لا تحتمل التأخير.',
        },
        body: {
            en: 'All-terrain and truck-mounted cranes that drive to site, set up in hours and leave the same day. The right call for steel erection, plant installation and shutdown work anywhere in the Emirates.',
            ar: 'رافعات لجميع التضاريس ورافعات محمولة على شاحنات تصل إلى الموقع وتُجهَّز خلال ساعات وتغادر في اليوم نفسه. الخيار الأمثل لتركيب الهياكل الفولاذية والمعدات وأعمال الإيقاف المجدولة في أنحاء الإمارات.',
        },
        uses: {
            en: [
                'Steel and precast erection',
                'Chillers, generators and plant',
                'Refinery and factory shutdowns',
                'Tower crane assembly',
            ],
            ar: [
                'تركيب الهياكل الفولاذية والخرسانة مسبقة الصب',
                'رفع المبردات والمولدات والمعدات',
                'إيقافات المصافي والمصانع',
                'تركيب الرافعات البرجية',
            ],
        },
        specs: {
            en: [
                ['Typical capacity', '50 – 1,000 t'],
                ['Main boom', 'Up to 80 m, plus jib'],
                ['Supplied with', 'Operator and rigger on request'],
            ],
            ar: [
                ['القدرة المعتادة', '50 – 1000 طن'],
                ['الذراع الرئيسي', 'حتى 80 م مع ذراع إضافي'],
                ['يُورَّد مع', 'مشغّل ومُثبّت أحمال عند الطلب'],
            ],
        },
    },
    {
        slug: 'rough-terrain-cranes',
        group: 'lifting',
        image: 'rough-terrain-cranes',
        range: { en: '25 – 130 t', ar: '25 – 130 طنًا' },
        name: { en: 'Rough Terrain Cranes', ar: 'رافعات الطرق الوعرة' },
        tagline: {
            en: 'Built for sand, gravel and everything unpaved.',
            ar: 'مصمَّمة للرمال والحصى وكل أرض غير ممهدة.',
        },
        body: {
            en: 'Compact, four-wheel-steer cranes that work where the road ends. They pick and carry on unprepared ground, which makes them a fixture on oil and gas plots and early-stage infrastructure sites.',
            ar: 'رافعات مدمجة بتوجيه رباعي تعمل حيث ينتهي الطريق. ترفع وتتحرك بالحمولة على الأرض غير المجهزة، ولذلك تجدها في مواقع النفط والغاز ومشاريع البنية التحتية في مراحلها الأولى.',
        },
        uses: {
            en: [
                'Unprepared and sandy sites',
                'Oil and gas plot work',
                'Pick-and-carry duties',
                'Pipe and structural handling',
            ],
            ar: [
                'المواقع الرملية وغير المجهزة',
                'أعمال مواقع النفط والغاز',
                'الرفع والتنقل بالحمولة',
                'مناولة الأنابيب والهياكل',
            ],
        },
        specs: {
            en: [
                ['Typical capacity', '25 – 130 t'],
                ['Drive', '4×4, all-wheel steer'],
                ['Best for', 'Long stays on rough ground'],
            ],
            ar: [
                ['القدرة المعتادة', '25 – 130 طنًا'],
                ['الدفع', 'رباعي مع توجيه لجميع العجلات'],
                ['الأنسب لـ', 'الإقامة الطويلة على أرض وعرة'],
            ],
        },
    },
    {
        slug: 'crawler-cranes',
        group: 'lifting',
        image: 'crawler-cranes',
        range: { en: '80 – 750 t', ar: '80 – 750 طنًا' },
        name: { en: 'Crawler Cranes', ar: 'الرافعات الزاحفة' },
        tagline: {
            en: 'Heavy capacity that stays for the whole programme.',
            ar: 'قدرة رفع ثقيلة تلازم المشروع حتى نهايته.',
        },
        body: {
            en: 'Lattice-boom cranes on tracks for the heaviest and highest lifts. They travel under load, hold capacity at long radius and suit projects that need a crane on site for months, not days.',
            ar: 'رافعات بذراع شبكي على جنازير لأثقل الأحمال وأعلاها. تتحرك وهي محمّلة وتحافظ على قدرتها عند المدى البعيد، وتناسب المشاريع التي تحتاج رافعة في الموقع لأشهر لا لأيام.',
        },
        uses: {
            en: [
                'Bridge and precast segments',
                'Piling and foundation work',
                'Marine and quayside lifts',
                'Process modules and vessels',
            ],
            ar: [
                'قطع الجسور والخرسانة مسبقة الصب',
                'أعمال الخوازيق والأساسات',
                'الرفع البحري وعلى الأرصفة',
                'وحدات وأوعية المعالجة',
            ],
        },
        specs: {
            en: [
                ['Typical capacity', '80 – 750 t'],
                ['Boom', 'Lattice, with luffing jib options'],
                ['Mobilisation', 'Delivered in sections, assembled on site'],
            ],
            ar: [
                ['القدرة المعتادة', '80 – 750 طنًا'],
                ['الذراع', 'شبكي مع خيارات ذراع متغير الزاوية'],
                ['التجهيز', 'تُنقل أجزاءً وتُركَّب في الموقع'],
            ],
        },
    },
    {
        slug: 'excavators',
        group: 'earthmoving',
        image: 'excavators',
        range: { en: '20 – 50 t', ar: '20 – 50 طنًا' },
        name: { en: 'Excavators', ar: 'الحفارات' },
        tagline: {
            en: 'Bulk digging, trenching and breaking, on schedule.',
            ar: 'حفر وخنادق وتكسير، في الموعد.',
        },
        body: {
            en: 'Tracked excavators for mass excavation, trenching and loading, with hydraulic breakers available for the rock that the UAE keeps under its sand.',
            ar: 'حفارات مجنزرة لأعمال الحفر الكبيرة والخنادق والتحميل، مع كسّارات هيدروليكية للصخر الذي تخفيه رمال الإمارات.',
        },
        uses: {
            en: [
                'Basement and bulk excavation',
                'Utility trenches',
                'Rock breaking with hammer',
                'Loading tippers',
            ],
            ar: [
                'حفر الأقبية والحفريات الكبيرة',
                'خنادق المرافق',
                'تكسير الصخور بالمطرقة',
                'تحميل القلابات',
            ],
        },
        specs: {
            en: [
                ['Operating weight', '20 – 50 t'],
                ['Attachments', 'Bucket, breaker, long reach'],
                ['Undercarriage', 'Tracked'],
            ],
            ar: [
                ['الوزن التشغيلي', '20 – 50 طنًا'],
                ['الملحقات', 'جاروف، كسّارة، ذراع طويل'],
                ['الهيكل السفلي', 'جنازير'],
            ],
        },
    },
    {
        slug: 'wheel-loaders-graders',
        group: 'earthmoving',
        image: 'wheel-loaders-graders',
        range: { en: '2.5 – 5 m³', ar: '2.5 – 5 م³' },
        name: {
            en: 'Wheel Loaders & Graders',
            ar: 'اللوادر والممهدات',
        },
        tagline: {
            en: 'Move the stockpile, then finish the surface.',
            ar: 'انقل الركام ثم أنجز تسوية السطح.',
        },
        body: {
            en: 'Wheel loaders that keep trucks and plants fed, and motor graders that bring road base and platforms to level. Hired together on most road and site-preparation packages.',
            ar: 'لوادر بعجلات تغذّي الشاحنات والمحطات، وممهدات تضبط منسوب طبقات الطرق والمنصات. تُستأجر معًا في معظم أعمال الطرق وتجهيز المواقع.',
        },
        uses: {
            en: [
                'Stockpile and truck loading',
                'Road base grading',
                'Platform levelling',
                'Site clearance',
            ],
            ar: [
                'تحميل الركام والشاحنات',
                'تسوية طبقات الطرق',
                'تسوية المنصات',
                'تنظيف المواقع',
            ],
        },
        specs: {
            en: [
                ['Loader bucket', '2.5 – 5 m³'],
                ['Grader blade', '12 – 14 ft'],
                ['Typical pairing', 'With rollers and tippers'],
            ],
            ar: [
                ['جاروف اللودر', '2.5 – 5 م³'],
                ['شفرة الممهدة', '12 – 14 قدمًا'],
                ['تعمل عادةً مع', 'المداحل والقلابات'],
            ],
        },
    },
    {
        slug: 'backhoe-loaders',
        group: 'earthmoving',
        image: 'backhoe-loaders',
        range: { en: '8 t class', ar: 'فئة 8 أطنان' },
        name: { en: 'Backhoe Loaders', ar: 'اللوادر الحفارة' },
        tagline: {
            en: 'One machine for the dig, the load and the tidy-up.',
            ar: 'آلة واحدة للحفر والتحميل والتنظيف.',
        },
        body: {
            en: 'The most versatile machine on a small site. A backhoe loader digs service trenches, backfills, loads and drives itself to the next job without a trailer.',
            ar: 'الآلة الأكثر تنوعًا في المواقع الصغيرة. تحفر خنادق الخدمات وتردم وتحمّل وتنتقل بنفسها إلى المهمة التالية دون مقطورة.',
        },
        uses: {
            en: [
                'Service and utility trenches',
                'Backfilling and loading',
                'Small excavations',
                'General site support',
            ],
            ar: [
                'خنادق الخدمات والمرافق',
                'الردم والتحميل',
                'الحفريات الصغيرة',
                'الدعم العام للموقع',
            ],
        },
        specs: {
            en: [
                ['Class', '8 t, 4WD'],
                ['Dig depth', 'Around 4.5 – 6 m'],
                ['Travel', 'Self-driven between sites'],
            ],
            ar: [
                ['الفئة', '8 أطنان، دفع رباعي'],
                ['عمق الحفر', 'نحو 4.5 – 6 م'],
                ['التنقل', 'تنتقل ذاتيًا بين المواقع'],
            ],
        },
    },
    {
        slug: 'road-rollers',
        group: 'earthmoving',
        image: 'road-rollers',
        range: { en: '3 – 20 t', ar: '3 – 20 طنًا' },
        name: { en: 'Road Rollers', ar: 'مداحل الطرق' },
        tagline: {
            en: 'Compaction you can test and sign off.',
            ar: 'دمك يجتاز الاختبار ويُعتمد.',
        },
        body: {
            en: 'Single-drum, tandem and pneumatic rollers for soil, sub-base and asphalt. Sized to the layer you are compacting, from footpath trenches to highway lanes.',
            ar: 'مداحل بأسطوانة واحدة ومزدوجة وهوائية للتربة والطبقات الأساسية والأسفلت. نختار حجمها وفق الطبقة المطلوب دمكها، من خنادق الأرصفة إلى حارات الطرق السريعة.',
        },
        uses: {
            en: [
                'Soil and sub-base compaction',
                'Asphalt finishing',
                'Trench reinstatement',
                'Car parks and platforms',
            ],
            ar: [
                'دمك التربة والطبقات الأساسية',
                'إنهاء الأسفلت',
                'إعادة ردم الخنادق',
                'المواقف والمنصات',
            ],
        },
        specs: {
            en: [
                ['Operating weight', '3 – 20 t'],
                ['Types', 'Single drum, tandem, pneumatic'],
                ['Typical pairing', 'With graders and water tankers'],
            ],
            ar: [
                ['الوزن التشغيلي', '3 – 20 طنًا'],
                ['الأنواع', 'أسطوانة واحدة، مزدوجة، هوائية'],
                ['تعمل عادةً مع', 'الممهدات وصهاريج المياه'],
            ],
        },
    },
    {
        slug: 'forklifts',
        group: 'handling',
        image: 'forklifts',
        range: { en: '3 – 16 t', ar: '3 – 16 طنًا' },
        name: { en: 'Forklifts', ar: 'الرافعات الشوكية' },
        tagline: {
            en: 'Yard and warehouse handling, from pallets to pipe.',
            ar: 'مناولة في الساحات والمستودعات، من المنصات إلى الأنابيب.',
        },
        body: {
            en: 'Diesel forklifts for laydown yards, fabrication shops and warehouses. Higher-capacity units handle pipe bundles, steel and loaded containers.',
            ar: 'رافعات شوكية تعمل بالديزل لساحات التخزين وورش التصنيع والمستودعات. الوحدات الأعلى قدرة تناول حزم الأنابيب والفولاذ والحاويات المحمّلة.',
        },
        uses: {
            en: [
                'Laydown yards',
                'Warehouse loading',
                'Pipe and steel handling',
                'Container stuffing',
            ],
            ar: [
                'ساحات التخزين',
                'تحميل المستودعات',
                'مناولة الأنابيب والفولاذ',
                'تعبئة الحاويات',
            ],
        },
        specs: {
            en: [
                ['Capacity', '3 – 16 t'],
                ['Power', 'Diesel'],
                ['Options', 'Side shift, fork extensions'],
            ],
            ar: [
                ['القدرة', '3 – 16 طنًا'],
                ['المحرك', 'ديزل'],
                ['الخيارات', 'إزاحة جانبية، امتدادات للشوك'],
            ],
        },
    },
    {
        slug: 'skid-steer-loaders',
        group: 'handling',
        image: 'skid-steer-loaders',
        range: { en: '0.7 – 1.3 t', ar: '0.7 – 1.3 طن' },
        name: { en: 'Skid Steer Loaders', ar: 'اللوادر الانزلاقية' },
        tagline: {
            en: 'Small footprint, serious output.',
            ar: 'حجم صغير وإنتاجية كبيرة.',
        },
        body: {
            en: 'Compact loaders that turn in their own length. They clear basements, feed mixers and run attachments in spaces no other machine can enter.',
            ar: 'لوادر مدمجة تدور في مكانها. تنظّف الأقبية وتغذّي الخلاطات وتشغّل الملحقات في أماكن لا تدخلها آلة أخرى.',
        },
        uses: {
            en: [
                'Basement and interior clearing',
                'Landscaping',
                'Sweeping and housekeeping',
                'Breaker and auger work',
            ],
            ar: [
                'تنظيف الأقبية والمساحات الداخلية',
                'تنسيق الحدائق',
                'الكنس وترتيب الموقع',
                'أعمال الكسّارة والمثقاب',
            ],
        },
        specs: {
            en: [
                ['Rated load', '0.7 – 1.3 t'],
                ['Attachments', 'Bucket, sweeper, breaker, forks'],
                ['Access', 'Fits standard site gates'],
            ],
            ar: [
                ['الحمولة المقدَّرة', '0.7 – 1.3 طن'],
                ['الملحقات', 'جاروف، مكنسة، كسّارة، شوك'],
                ['الدخول', 'تمرّ من بوابات المواقع القياسية'],
            ],
        },
    },
    {
        slug: 'telehandlers',
        group: 'handling',
        image: 'telehandlers',
        range: { en: 'Up to 17 m', ar: 'حتى 17 م' },
        name: { en: 'Telehandlers', ar: 'الرافعات التلسكوبية' },
        tagline: {
            en: 'Forklift strength with a crane’s reach.',
            ar: 'قوة الرافعة الشوكية بمدى الرافعة.',
        },
        body: {
            en: 'Telescopic handlers that place pallets, blocks and rebar onto upper floors and over obstacles. Quick to move, simple to operate and happy on rough ground.',
            ar: 'رافعات تلسكوبية تضع المنصات والطابوق وحديد التسليح في الطوابق العليا وفوق العوائق. سريعة التنقل وسهلة التشغيل وتعمل بثبات على الأرض الوعرة.',
        },
        uses: {
            en: [
                'Loading upper floors',
                'Block, rebar and pallets',
                'Façade and fit-out materials',
                'Event and exhibition builds',
            ],
            ar: [
                'تحميل الطوابق العليا',
                'الطابوق وحديد التسليح والمنصات',
                'مواد الواجهات والتشطيبات',
                'تجهيز الفعاليات والمعارض',
            ],
        },
        specs: {
            en: [
                ['Capacity', '3 – 4 t'],
                ['Lift height', 'Up to 17 m'],
                ['Attachments', 'Forks, bucket, jib, platform'],
            ],
            ar: [
                ['القدرة', '3 – 4 أطنان'],
                ['ارتفاع الرفع', 'حتى 17 م'],
                ['الملحقات', 'شوك، جاروف، ذراع، منصة'],
            ],
        },
    },
    {
        slug: 'boom-trucks',
        group: 'transport',
        image: 'boom-trucks',
        range: { en: '3 – 20 t', ar: '3 – 20 طنًا' },
        name: { en: 'Boom Trucks', ar: 'شاحنات الرافعة' },
        tagline: {
            en: 'Deliver it and place it with one vehicle.',
            ar: 'مركبة واحدة للتوصيل والتنزيل.',
        },
        body: {
            en: 'Flatbed trucks with their own loader crane. They collect, deliver and offload cabins, generators and materials without sending a second machine.',
            ar: 'شاحنات مسطحة برافعة تحميل ذاتية. تستلم وتوصّل وتنزّل الكبائن والمولدات والمواد دون الحاجة إلى آلة ثانية.',
        },
        uses: {
            en: [
                'Self-loading deliveries',
                'Site cabins and generators',
                'Light lifts on tight streets',
                'Signage and lighting poles',
            ],
            ar: [
                'التوصيل مع التحميل الذاتي',
                'كبائن المواقع والمولدات',
                'الرفع الخفيف في الشوارع الضيقة',
                'اللوحات وأعمدة الإنارة',
            ],
        },
        specs: {
            en: [
                ['Crane capacity', '3 – 20 t'],
                ['Deck', 'Flatbed, 6 – 12 m'],
                ['Supplied with', 'Driver-operator'],
            ],
            ar: [
                ['قدرة الرافعة', '3 – 20 طنًا'],
                ['السطح', 'مسطح، 6 – 12 م'],
                ['تُورَّد مع', 'سائق مشغّل'],
            ],
        },
    },
    {
        slug: 'dump-trucks',
        group: 'transport',
        image: 'dump-trucks',
        range: { en: '18 – 20 m³', ar: '18 – 20 م³' },
        name: { en: 'Dump Trucks', ar: 'الشاحنات القلابة' },
        tagline: {
            en: 'Keep the excavation moving, load after load.',
            ar: 'حمولة بعد حمولة ليبقى الحفر مستمرًا.',
        },
        body: {
            en: 'Tipper trucks for earth, aggregate and demolition material. Hired singly or as a fleet matched to your excavator output and haul distance.',
            ar: 'شاحنات قلابة للتربة والركام ومخلفات الهدم. تُستأجر منفردة أو كأسطول يُحدَّد وفق إنتاجية الحفارة ومسافة النقل.',
        },
        uses: {
            en: [
                'Earth and aggregate haulage',
                'Demolition debris',
                'Backfill supply',
                'Site clearance',
            ],
            ar: [
                'نقل التربة والركام',
                'مخلفات الهدم',
                'توريد مواد الردم',
                'تنظيف المواقع',
            ],
        },
        specs: {
            en: [
                ['Body', '18 – 20 m³'],
                ['Configuration', '6×4 tipper'],
                ['Supplied with', 'Driver'],
            ],
            ar: [
                ['الصندوق', '18 – 20 م³'],
                ['التكوين', 'قلاب 6×4'],
                ['تُورَّد مع', 'سائق'],
            ],
        },
    },
    {
        slug: 'low-bed-trailers',
        group: 'transport',
        image: 'low-bed-trailers',
        range: { en: '40 – 100 t', ar: '40 – 100 طن' },
        name: { en: 'Low Bed Trailers', ar: 'المقطورات المنخفضة' },
        tagline: {
            en: 'Heavy plant, moved between emirates with the paperwork done.',
            ar: 'نقل المعدات الثقيلة بين الإمارات مع إنجاز التصاريح.',
        },
        body: {
            en: 'Low-bed and multi-axle trailers for machines and oversize loads. Route survey, permits and escorts are arranged as part of the move.',
            ar: 'مقطورات منخفضة ومتعددة المحاور لنقل الآلات والحمولات الاستثنائية. نرتّب مسح المسار والتصاريح والمرافقة ضمن عملية النقل.',
        },
        uses: {
            en: [
                'Plant mobilisation',
                'Oversize and heavy loads',
                'Transformers and modules',
                'Inter-emirate moves',
            ],
            ar: [
                'نقل المعدات إلى المواقع',
                'الحمولات الثقيلة والاستثنائية',
                'المحولات والوحدات',
                'النقل بين الإمارات',
            ],
        },
        specs: {
            en: [
                ['Payload', '40 – 100 t'],
                ['Axles', '3 – 6, extendable options'],
                ['Included', 'Permits and escort planning'],
            ],
            ar: [
                ['الحمولة', '40 – 100 طن'],
                ['المحاور', '3 – 6 مع خيارات قابلة للتمديد'],
                ['يشمل', 'التصاريح وتخطيط المرافقة'],
            ],
        },
    },
];

export function findFleetItem(slug: string): FleetItem | undefined {
    return fleet.find((item) => item.slug === slug);
}
