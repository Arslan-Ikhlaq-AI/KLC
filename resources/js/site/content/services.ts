/**
 * The services section of the home page: the six services, each with one
 * line saying what it is, in both languages.
 *
 * WRITTEN TO FILL THE SECTION. The six services were already on the site;
 * the line under each was written from common practice for crane hire in
 * the UAE. Check each against what KLC really provides before the site
 * goes live.
 */

/**
 * Whether the services section is shown on the home page. Off for now, at
 * the owner's request (26 December 2026): the section and the footer link
 * to it are both hidden. Set to true to bring them back.
 */
export const SHOW_SERVICES: boolean = false;

/** The services, in the order they are shown. */
export const SERVICE_IDS = [
    'hire',
    'planning',
    'crew',
    'transport',
    'assembly',
    'maintenance',
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

export const servicesEn = {
    label: 'Services',
    lines: ['Hire the crane.', 'We bring *the rest.*'],
    intro: 'The plan, the crew, the transport and the upkeep can all come with the machine, from one team and on one contract.',
    note: 'One quote covers whichever of these your job needs.',
    // One entry per service, in the order of SERVICE_IDS. `short` is the
    // name used on the portfolio page.
    items: [
        {
            id: 'hire',
            short: 'Hire',
            title: 'Crane & equipment hire',
            body: 'Mobile cranes from 50 to 1,000 tonnes and the plant that works beside them, for a day or for the whole project.',
        },
        {
            id: 'planning',
            short: 'Planning',
            title: 'Lift planning',
            body: 'A site visit, the right crane for the load and a written lift plan before anything leaves the yard.',
        },
        {
            id: 'crew',
            short: 'Crew',
            title: 'Operators & crew',
            body: 'Certified operators, riggers and lifting supervisors who stay with the machine for the whole hire.',
        },
        {
            id: 'transport',
            short: 'Transport',
            title: 'Transport to site',
            body: 'Low-bed transport with the permits and escorts the route needs, so the machine is working on day one.',
        },
        {
            id: 'assembly',
            short: 'Assembly',
            title: 'Assembly & dismantling',
            body: 'Large cranes arrive in pieces. Our crew builds them on your site and takes them down at the end.',
        },
        {
            id: 'maintenance',
            short: 'Upkeep',
            title: 'Maintenance & breakdown',
            body: 'Servicing on site and a breakdown line answered day and night, with a replacement machine if a repair runs long.',
        },
    ],
};

export type ServicesCopy = typeof servicesEn;

export const servicesAr: ServicesCopy = {
    label: 'الخدمات',
    lines: ['استأجر الرافعة.', 'والباقي *علينا.*'],
    intro: 'التخطيط والطاقم والنقل والصيانة تأتي كلها مع الآلة، من فريق واحد وفي عقد واحد.',
    note: 'عرض سعر واحد يشمل ما يحتاجه عملك من هذه الخدمات.',
    items: [
        {
            id: 'hire',
            short: 'التأجير',
            title: 'تأجير الرافعات والمعدات',
            body: 'رافعات متحركة من 50 إلى 1000 طن ومعها المعدات التي تعمل إلى جانبها، ليوم واحد أو لمدة المشروع كله.',
        },
        {
            id: 'planning',
            short: 'التخطيط',
            title: 'تخطيط الرفع',
            body: 'معاينة للموقع، واختيار الرافعة المناسبة للحمل، وخطة رفع مكتوبة قبل خروج أي معدة من الساحة.',
        },
        {
            id: 'crew',
            short: 'الطاقم',
            title: 'المشغّلون والطاقم',
            body: 'مشغّلون معتمدون ومثبّتو أحمال ومشرفو رفع يلازمون الآلة طوال مدة الإيجار.',
        },
        {
            id: 'transport',
            short: 'النقل',
            title: 'النقل إلى الموقع',
            body: 'نقل على مقطورات منخفضة مع ما يتطلبه المسار من تصاريح ومرافقة، لتعمل الآلة من اليوم الأول.',
        },
        {
            id: 'assembly',
            short: 'التركيب',
            title: 'التركيب والتفكيك',
            body: 'الرافعات الكبيرة تصل قطعًا. طاقمنا يركّبها في موقعك ويفكّكها عند انتهاء العمل.',
        },
        {
            id: 'maintenance',
            short: 'الصيانة',
            title: 'الصيانة والأعطال',
            body: 'صيانة في الموقع وخط أعطال يُرَد عليه ليلًا ونهارًا، وآلة بديلة إذا طال الإصلاح.',
        },
    ],
};
