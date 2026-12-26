/**
 * The home page's "Mobile cranes" section (sections/cranes.tsx): the
 * sizes of crane KLC rents out, and the section's own words in English
 * and Arabic.
 *
 * KLC rents cranes only. The sizes are the ones the client named by
 * voice on 2026-12-26: 50, 75, 100, 300, 500 and 1,000 t, and one more
 * that was written down as "to 50 ton" and is read here as 250 t (not
 * confirmed). 150 and 200 t are added from the list of cranes they said
 * the day before that they had bought. The same list is in
 * config/klc.php (crane_sizes), which the quote page checks against.
 *
 * Everything written about a size here is indicative and was written for
 * the site, not taken from a load chart: the boom lengths are what is
 * usual for a crane of that size, and the jobs are examples. Check them
 * against the real cranes before the site goes live.
 *
 * Every size has a picture of its own, and none of them is of KLC's own
 * crane. Three (50, 100 and 150 t) are the cut-outs the home page's
 * opening uses. The other six are a crane maker's product pictures with
 * the maker's and model names taken off and KLC set in their place, and
 * four of those are of a crane a little off the size they stand for: the
 * 75 t shows a 70 t crane, the 200 t a 220 t, the 500 t a 450 t and the
 * 1,000 t an 800 t. See public/media/CREDITS.md.
 */

import type { Locale } from '@/site/i18n';

type Localized<T> = Record<Locale, T>;

export type CraneKind = 'truck' | 'all-terrain';

export type CranePicture =
    | 'truck-50'
    | 'truck-75'
    | 'truck-100'
    | 'at-150'
    | 'at-200'
    | 'at-250'
    | 'at-300'
    | 'at-500'
    | 'at-1000';

/**
 * The pictures in public/media/cranes, as the tools in storage/app/
 * cranes/tools wrote them: the two widths on disk, the picture's height
 * over its width, and how much of its height is shadow under the wheels.
 * "span" is how much of the stage's width the crane takes: the pictures
 * are taken from different sides, so each is sized by eye to stand a
 * little larger than the size before it without outgrowing the stage.
 */
export const PICTURES: Record<
    CranePicture,
    { widths: [number, number]; ratio: number; under: number; span: number }
> = {
    'truck-50': { widths: [800, 1600], ratio: 0.5475, under: 0.0441, span: 82 },
    'truck-75': { widths: [800, 1600], ratio: 0.7568, under: 0.1183, span: 74 },
    'truck-100': {
        widths: [800, 1600],
        ratio: 0.5289,
        under: 0.0455,
        span: 92,
    },
    'at-150': { widths: [640, 1280], ratio: 0.5254, under: 0.0461, span: 90 },
    'at-200': { widths: [720, 1440], ratio: 0.822, under: 0.0749, span: 74 },
    'at-250': { widths: [800, 1600], ratio: 0.5284, under: 0.0032, span: 100 },
    'at-300': { widths: [800, 1600], ratio: 0.5781, under: 0.0669, span: 100 },
    'at-500': { widths: [720, 1440], ratio: 0.7125, under: 0.1175, span: 90 },
    'at-1000': { widths: [800, 1600], ratio: 0.6204, under: 0.1025, span: 106 },
};

export type CraneSize = {
    tonnes: number;
    kind: CraneKind;
    picture: CranePicture;
    /** The longest main boom usual for the size, in metres, for the gauge. */
    reach: number;
    /** One sentence on what the size is for. */
    line: Localized<string>;
    /** Main boom length usual for the size. */
    boom: Localized<string>;
    /** How it reaches the site. */
    arrives: Localized<string>;
    /** Examples of what it is hired to lift. */
    jobs: Localized<string[]>;
};

const DRIVES_IN: Localized<string> = {
    en: 'Drives in on the road, ready to work',
    ar: 'تصل على الطريق جاهزة للعمل',
};

const WEIGHT_BY_TRUCK: Localized<string> = {
    en: 'Drives in; its counterweight follows by truck',
    ar: 'تصل على الطريق، ويتبعها ثقل الموازنة على شاحنة',
};

const WEIGHT_BY_TRAILER: Localized<string> = {
    en: 'Drives in; its counterweight follows on trailers',
    ar: 'تصل على الطريق، ويتبعها ثقل الموازنة على مقطورات',
};

const CONVOY: Localized<string> = {
    en: 'Arrives as a convoy and is rigged on site',
    ar: 'تصل ضمن قافلة وتُجهَّز في الموقع',
};

export const craneSizes: CraneSize[] = [
    {
        tonnes: 50,
        kind: 'truck',
        picture: 'truck-50',
        reach: 45,
        line: {
            en: 'The everyday crane for rooftop plant and light steel. It drives in, sets up quickly and is off site the same day.',
            ar: 'رافعة الأعمال اليومية لمعدات الأسطح والهياكل الفولاذية الخفيفة. تصل بنفسها وتُجهَّز سريعًا وتغادر الموقع في اليوم نفسه.',
        },
        boom: { en: '40 to 45 m', ar: 'من 40 إلى 45 م' },
        arrives: DRIVES_IN,
        jobs: {
            en: ['Rooftop chillers', 'Generators', 'Site cabins'],
            ar: ['مبردات الأسطح', 'المولدات', 'كبائن المواقع'],
        },
    },
    {
        tonnes: 75,
        kind: 'truck',
        picture: 'truck-75',
        reach: 50,
        line: {
            en: 'More reach and capacity than the 50 t, and it still arrives as a single vehicle.',
            ar: 'مدى وقدرة أكبر من رافعة الخمسين طنًا، وتصل كذلك مركبةً واحدة.',
        },
        boom: { en: '45 to 50 m', ar: 'من 45 إلى 50 م' },
        arrives: DRIVES_IN,
        jobs: {
            en: ['Steel frames', 'Precast stairs and slabs', 'Storage tanks'],
            ar: [
                'الهياكل الفولاذية',
                'السلالم والبلاطات مسبقة الصب',
                'خزانات التخزين',
            ],
        },
    },
    {
        tonnes: 100,
        kind: 'truck',
        picture: 'truck-100',
        reach: 60,
        line: {
            en: 'The largest of the truck cranes, with the boom for roof steel and tower crane work.',
            ar: 'أكبر الرافعات المحمولة على شاحنات، بذراع يكفي لفولاذ الأسقف وأعمال الرافعات البرجية.',
        },
        boom: { en: '50 to 60 m', ar: 'من 50 إلى 60 م' },
        arrives: DRIVES_IN,
        jobs: {
            en: ['Roof trusses', 'Tower crane erection', 'Plant and machinery'],
            ar: [
                'جمالونات الأسقف',
                'تركيب الرافعات البرجية',
                'المعدات والآلات',
            ],
        },
    },
    {
        tonnes: 150,
        kind: 'all-terrain',
        picture: 'at-150',
        reach: 65,
        line: {
            en: 'Steers on every axle, so it works on sites a truck crane cannot turn in, with the capacity for heavy precast.',
            ar: 'تُوجَّه بجميع محاورها، فتعمل في مواقع لا تستطيع رافعة الشاحنة الدوران فيها، بقدرة تكفي للخرسانة مسبقة الصب الثقيلة.',
        },
        boom: { en: '55 to 65 m', ar: 'من 55 إلى 65 م' },
        arrives: WEIGHT_BY_TRUCK,
        jobs: {
            en: ['Tower crane assembly', 'Heavy precast', 'Tanks and silos'],
            ar: [
                'تجميع الرافعات البرجية',
                'الخرسانة مسبقة الصب الثقيلة',
                'الخزانات والصوامع',
            ],
        },
    },
    {
        tonnes: 200,
        kind: 'all-terrain',
        picture: 'at-200',
        reach: 70,
        line: {
            en: 'The size for bridge beams and large vessels, with reach to spare across a wide building.',
            ar: 'الحجم المناسب لعوارض الجسور والأوعية الكبيرة، بمدى يغطي المباني العريضة.',
        },
        boom: { en: '60 to 70 m', ar: 'من 60 إلى 70 م' },
        arrives: WEIGHT_BY_TRUCK,
        jobs: {
            en: ['Bridge beams', 'Large vessels', 'Long-reach roof lifts'],
            ar: ['عوارض الجسور', 'الأوعية الكبيرة', 'رفع الأسقف بمدى بعيد'],
        },
    },
    {
        tonnes: 250,
        kind: 'all-terrain',
        picture: 'at-250',
        reach: 75,
        line: {
            en: 'Heavy lifts at a long radius: plant set deep inside a site from one position.',
            ar: 'أحمال ثقيلة عند مدى بعيد: معدات تُوضَع في عمق الموقع من موضع واحد.',
        },
        boom: { en: '65 to 75 m', ar: 'من 65 إلى 75 م' },
        arrives: WEIGHT_BY_TRAILER,
        jobs: {
            en: ['Heat exchangers', 'Precast bridge segments', 'Factory plant'],
            ar: [
                'المبادلات الحرارية',
                'قطع الجسور مسبقة الصب',
                'معدات المصانع',
            ],
        },
    },
    {
        tonnes: 300,
        kind: 'all-terrain',
        picture: 'at-300',
        reach: 80,
        line: {
            en: 'For girders, transformers and shutdown lifts that need capacity in hand.',
            ar: 'للعوارض الكبيرة والمحولات ورفعات الإيقاف التي تتطلب قدرة احتياطية.',
        },
        boom: { en: '75 to 80 m', ar: 'من 75 إلى 80 م' },
        arrives: WEIGHT_BY_TRAILER,
        jobs: {
            en: ['Bridge girders', 'Transformers', 'Refinery shutdowns'],
            ar: ['عوارض الجسور الرئيسية', 'المحولات', 'إيقافات المصافي'],
        },
    },
    {
        tonnes: 500,
        kind: 'all-terrain',
        picture: 'at-500',
        reach: 90,
        line: {
            en: 'A heavy-lift crane that still travels by road, for columns, turbines and modules.',
            ar: 'رافعة للأحمال الثقيلة تتنقل على الطريق، للأعمدة والتوربينات والوحدات.',
        },
        boom: { en: '80 to 90 m', ar: 'من 80 إلى 90 م' },
        arrives: CONVOY,
        jobs: {
            en: ['Process columns', 'Wind turbine parts', 'Heavy modules'],
            ar: ['أعمدة المعالجة', 'أجزاء توربينات الرياح', 'الوحدات الثقيلة'],
        },
    },
    {
        tonnes: 1000,
        kind: 'all-terrain',
        picture: 'at-1000',
        reach: 100,
        line: {
            en: 'The largest crane we rent out, for reactors and the heaviest single lifts.',
            ar: 'أكبر رافعة نؤجّرها، للمفاعلات وأثقل الرفعات المفردة.',
        },
        boom: { en: 'About 100 m', ar: 'نحو 100 م' },
        arrives: CONVOY,
        jobs: {
            en: ['Reactors', 'Refinery columns', 'Bridge spans'],
            ar: ['المفاعلات', 'أعمدة المصافي', 'بحور الجسور'],
        },
    },
];

/** A size as it is written: 1,000 in English, 1000 in Arabic. */
export function tonnesText(tonnes: number, locale: Locale): string {
    return locale === 'ar' ? String(tonnes) : tonnes.toLocaleString('en-US');
}

const en = {
    label: 'Cranes for hire',
    lines: ['Mobile cranes,', '*50 to 1,000 tonnes.*'],
    intro: 'KLC rents out mobile cranes, and only cranes. Pick a size to see its boom and the work it is hired for.',
    /** Names the row of sizes for screen readers. */
    sizes: 'Crane size',
    unit: 't',
    kinds: {
        truck: { one: 'truck crane', many: 'Truck cranes' },
        'all-terrain': { one: 'all-terrain crane', many: 'All-terrain cranes' },
    } satisfies Record<CraneKind, { one: string; many: string }>,
    title: (tonnes: number, kind: string) =>
        `${tonnesText(tonnes, 'en')} t ${kind}`,
    facts: { boom: 'Main boom', arrives: 'Gets to site', jobs: 'Hired for' },
    /** The jobs of a size, run together as one line. */
    list: (jobs: string[]) =>
        jobs
            .map((job, index) =>
                index === 0 ? job : job[0].toLowerCase() + job.slice(1),
            )
            .join(', '),
    quote: 'Quote this crane',
    unsure: 'Not sure of the size?',
    smaller: 'Smaller crane',
    larger: 'Larger crane',
    /** The button that stops and starts the section moving through the sizes by itself. */
    tour: {
        stop: 'Stop moving through the sizes',
        start: 'Move through the sizes',
    },
    note: 'Boom lengths are typical for each size. The exact crane and its load chart are confirmed with your quote.',
};

const ar: typeof en = {
    label: 'رافعات للإيجار',
    lines: ['رافعات متحركة،', '*من 50 إلى 1000 طن.*'],
    intro: 'تؤجّر KLC الرافعات المتحركة، والرافعات فقط. اختر الحجم لتعرف ذراعه والأعمال التي يُستأجر لها.',
    sizes: 'حجم الرافعة',
    unit: 'طن',
    kinds: {
        truck: {
            one: 'رافعة محمولة على شاحنة',
            many: 'رافعات محمولة على شاحنات',
        },
        'all-terrain': {
            one: 'رافعة لجميع التضاريس',
            many: 'رافعات لجميع التضاريس',
        },
    },
    title: (tonnes: number, kind: string) =>
        `${kind} ${tonnes} ${tonnes % 100 === 0 ? 'طن' : 'طنًا'}`,
    facts: {
        boom: 'الذراع الرئيسي',
        arrives: 'الوصول إلى الموقع',
        jobs: 'تُستأجر لـ',
    },
    list: (jobs: string[]) => jobs.join('، '),
    quote: 'اطلب سعر هذه الرافعة',
    unsure: 'لست متأكدًا من الحجم؟',
    smaller: 'رافعة أصغر',
    larger: 'رافعة أكبر',
    tour: {
        stop: 'إيقاف التنقل بين الأحجام',
        start: 'التنقل بين الأحجام تلقائيًا',
    },
    note: 'أطوال الذراع نموذجية لكل حجم. تُؤكَّد الرافعة المحددة وجدول حمولاتها مع عرض السعر.',
};

export const cranesCopy: Record<Locale, typeof en> = { en, ar };
