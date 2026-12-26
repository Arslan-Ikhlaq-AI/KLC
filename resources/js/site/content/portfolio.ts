/**
 * The portfolio page: the jobs shown on it and the words for both
 * languages.
 *
 * SAMPLE CONTENT. These eight jobs were written to fill the page and show
 * how it works. They are typical of crane hire in the UAE, but they are
 * not jobs KLC has done: the places, cranes, loads and durations are
 * invented, and the pictures are stock (see public/media/CREDITS.md).
 * Replace every one with a real job and its own photograph before the
 * site goes live.
 */

import type { ServiceId } from '@/site/content/services';

/** The sectors a job can fall under, in the order of the filter. */
export const PORTFOLIO_SECTORS = [
    'construction',
    'infrastructure',
    'oil-gas',
    'marine',
    'manufacturing',
] as const;

export type PortfolioSector = (typeof PORTFOLIO_SECTORS)[number];

/**
 * One job: its sector, its picture, the figures under it (the crane's
 * class and the heaviest lift in tonnes, the lift height or working radius
 * in metres) and the services that went with it. Its words, and how long
 * the crane was on site, are in the copy below, by the same id.
 */
export type Job = {
    id: string;
    sector: PortfolioSector;
    /** Path under /media without the size suffix. */
    image: string;
    crane: number;
    load: number;
    reach: { kind: 'height' | 'radius'; value: number };
    services: ServiceId[];
};

export const JOBS: Job[] = [
    {
        id: 'tower-chillers',
        sector: 'construction',
        image: 'img/pf-tower',
        crane: 500,
        load: 9,
        reach: { kind: 'height', value: 142 },
        services: ['hire', 'planning', 'crew', 'transport'],
    },
    {
        id: 'culvert-units',
        sector: 'infrastructure',
        image: 'img/pf-culvert',
        crane: 200,
        load: 38,
        reach: { kind: 'radius', value: 14 },
        services: ['hire', 'planning', 'crew', 'transport', 'maintenance'],
    },
    {
        id: 'refinery-column',
        sector: 'oil-gas',
        image: 'img/refinery',
        crane: 750,
        load: 110,
        reach: { kind: 'height', value: 46 },
        services: [
            'hire',
            'planning',
            'crew',
            'transport',
            'assembly',
            'maintenance',
        ],
    },
    {
        id: 'tower-crane-down',
        sector: 'construction',
        image: 'img/pf-jib',
        crane: 200,
        load: 7,
        reach: { kind: 'height', value: 78 },
        services: ['hire', 'planning', 'crew', 'assembly'],
    },
    {
        id: 'bridge-deck',
        sector: 'infrastructure',
        image: 'img/pf-bridge',
        crane: 100,
        load: 12,
        reach: { kind: 'radius', value: 16 },
        services: ['hire', 'planning', 'crew'],
    },
    {
        id: 'quay-crane',
        sector: 'marine',
        image: 'img/port',
        crane: 500,
        load: 64,
        reach: { kind: 'radius', value: 20 },
        services: ['hire', 'planning', 'crew', 'transport', 'assembly'],
    },
    {
        id: 'press-line',
        sector: 'manufacturing',
        image: 'img/mobile-lift',
        crane: 150,
        load: 26,
        reach: { kind: 'radius', value: 11 },
        services: ['hire', 'planning', 'crew', 'transport'],
    },
    {
        id: 'crane-girders',
        sector: 'manufacturing',
        image: 'img/factory-crane',
        crane: 100,
        load: 14,
        reach: { kind: 'height', value: 12 },
        services: ['hire', 'crew', 'transport'],
    },
];

export const portfolioEn = {
    label: 'Portfolio',
    description:
        'A selection of lifting jobs across the Emirates: what was lifted, with which crane, and which services went with it.',
    hero: {
        lines: ['The work,', '*lift by lift.*'],
        intro: 'A selection of jobs from across the Emirates: what was lifted, with which crane, and which KLC services went with it.',
    },
    filter: 'Show jobs in',
    all: 'All work',
    sectors: {
        construction: 'Construction',
        infrastructure: 'Infrastructure',
        'oil-gas': 'Oil & gas',
        marine: 'Ports & marine',
        manufacturing: 'Industry',
    },
    facts: {
        crane: 'Crane class',
        load: 'Heaviest lift',
        height: 'Lift height',
        radius: 'Working radius',
        site: 'On site',
        services: 'Services on this job',
    },
    empty: 'No jobs to show in this sector yet.',
    // One entry per job, by its id.
    jobs: {
        'tower-chillers': {
            title: 'Six chillers onto a tower roof',
            place: 'Business Bay, Dubai',
            body: 'Rooftop plant for a 34-storey tower, lifted from a closed service road over two nights so the street stayed open by day.',
            site: '2 nights',
        },
        'culvert-units': {
            title: 'Precast culvert, set by two cranes',
            place: 'Al Ain road, Abu Dhabi',
            body: 'Forty-two culvert units placed along a new drainage line, the longest of them shared between two cranes working to one plan.',
            site: '3 weeks',
        },
        'refinery-column': {
            title: 'A process column, changed in a shutdown',
            place: 'Ruwais, Abu Dhabi',
            body: 'The old column out and the new one stood on its foundation inside a twelve-day turnaround, with crews on day and night shifts.',
            site: '12 days',
        },
        'tower-crane-down': {
            title: 'A tower crane, taken down',
            place: 'Al Majaz, Sharjah',
            body: 'Jib, counter-jib and mast sections brought down from a finished tower and loaded straight onto trailers at street level.',
            site: '2 days',
        },
        'bridge-deck': {
            title: 'Bearings and parapets on a creek bridge',
            place: 'Ras Al Khaimah',
            body: 'A crane working from the deck itself, positioned to the bridge’s load limits, during six night closures.',
            site: '6 nights',
        },
        'quay-crane': {
            title: 'Boom sections for a quay crane',
            place: 'Khor Fakkan port, Sharjah',
            body: 'Sections delivered by low-bed, assembled on the quay and lifted into place between vessel calls.',
            site: '4 days',
        },
        'press-line': {
            title: 'A press line into a new factory',
            place: 'Dubai Industrial City',
            body: 'Machines unloaded, turned and set on their foundations through a roof opening, ready for the installers the next morning.',
            site: '1 day',
        },
        'crane-girders': {
            title: 'Girders for an overhead crane',
            place: 'KIZAD, Abu Dhabi',
            body: 'Two 28-metre girders lifted onto their rails inside a working plant, around the production shifts.',
            site: '2 days',
        },
    } as Record<
        string,
        { title: string; place: string; body: string; site: string }
    >,
    cta: {
        lines: ['Have a lift', '*like these?*'],
        body: 'Tell us the load, the site and the dates. We will come back with the crane, the crew and a price.',
    },
};

export type PortfolioCopy = typeof portfolioEn;

export const portfolioAr: PortfolioCopy = {
    label: 'أعمالنا',
    description:
        'مختارات من أعمال الرفع في أنحاء الإمارات: ما الذي رُفع، وبأي رافعة، وما الخدمات التي رافقته.',
    hero: {
        lines: ['أعمالنا،', '*رفعة برفعة.*'],
        intro: 'مختارات من أعمالنا في أنحاء الإمارات: ما الذي رُفع، وبأي رافعة، وما خدمات KLC التي رافقته.',
    },
    filter: 'اعرض الأعمال في',
    all: 'كل الأعمال',
    sectors: {
        construction: 'الإنشاءات',
        infrastructure: 'البنية التحتية',
        'oil-gas': 'النفط والغاز',
        marine: 'الموانئ والملاحة',
        manufacturing: 'الصناعة',
    },
    facts: {
        crane: 'فئة الرافعة',
        load: 'أثقل رفعة',
        height: 'ارتفاع الرفع',
        radius: 'نصف قطر العمل',
        site: 'المدة في الموقع',
        services: 'الخدمات في هذا العمل',
    },
    empty: 'لا توجد أعمال في هذا القطاع بعد.',
    jobs: {
        'tower-chillers': {
            title: 'ستة مبرّدات إلى سطح برج',
            place: 'الخليج التجاري، دبي',
            body: 'معدات السطح لبرج من 34 طابقًا، رُفعت من طريق خدمة مغلق على مدى ليلتين ليبقى الشارع مفتوحًا نهارًا.',
            site: 'ليلتان',
        },
        'culvert-units': {
            title: 'عبّارة مسبقة الصب، برافعتين',
            place: 'طريق العين، أبوظبي',
            body: 'اثنتان وأربعون وحدة عبّارة وُضعت على خط تصريف جديد، وأطولها رُفع برافعتين تعملان وفق خطة واحدة.',
            site: '3 أسابيع',
        },
        'refinery-column': {
            title: 'برج معالجة، استُبدل خلال توقّف',
            place: 'الرويس، أبوظبي',
            body: 'أُخرج البرج القديم ونُصب الجديد على قاعدته خلال توقّف مدته اثنا عشر يومًا، بطواقم تعمل نهارًا وليلًا.',
            site: '12 يومًا',
        },
        'tower-crane-down': {
            title: 'تفكيك رافعة برجية',
            place: 'المجاز، الشارقة',
            body: 'أُنزلت الذراع والذراع المعاكسة وأجزاء البرج من مبنى مكتمل وحُمّلت مباشرة على المقطورات في الشارع.',
            site: 'يومان',
        },
        'bridge-deck': {
            title: 'مساند وحواجز لجسر على الخور',
            place: 'رأس الخيمة',
            body: 'رافعة تعمل من فوق سطح الجسر نفسه، موضوعة وفق حدود تحمّله، خلال ست إغلاقات ليلية.',
            site: '6 ليالٍ',
        },
        'quay-crane': {
            title: 'أجزاء ذراع لرافعة رصيف',
            place: 'ميناء خورفكان، الشارقة',
            body: 'وصلت الأجزاء على مقطورات منخفضة، ورُكّبت على الرصيف ورُفعت إلى مكانها بين مواعيد السفن.',
            site: '4 أيام',
        },
        'press-line': {
            title: 'خط مكابس إلى مصنع جديد',
            place: 'مدينة دبي الصناعية',
            body: 'أُنزلت الآلات وأُديرت ووُضعت على قواعدها عبر فتحة في السقف، جاهزة لفريق التركيب في الصباح التالي.',
            site: 'يوم واحد',
        },
        'crane-girders': {
            title: 'كمرات لرافعة علوية',
            place: 'كيزاد، أبوظبي',
            body: 'كمرتان بطول 28 مترًا رُفعتا إلى قضبانهما داخل مصنع عامل، بين ورديات الإنتاج.',
            site: 'يومان',
        },
    },
    cta: {
        lines: ['لديك رفعة', '*مثل هذه؟*'],
        body: 'أخبرنا بالحمولة والموقع والتواريخ، ونعود إليك بالرافعة والطاقم والسعر.',
    },
};
