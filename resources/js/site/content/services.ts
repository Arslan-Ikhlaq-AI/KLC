/**
 * The services section of the home page: the services, each with one
 * line saying what it is, in both languages.
 *
 * WRITTEN TO FILL THE SECTION. The services were already on the site;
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
    'transport',
    'assembly',
    'maintenance',
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

export const servicesEn = {
    label: 'Services',
    lines: ['Rent the machine.', 'We look after *the rest.*'],
    intro: 'Delivery, assembly and upkeep can all come with the machine, from one team and on one contract.',
    note: 'One quote covers whichever of these your job needs.',
    // One entry per service, in the order of SERVICE_IDS. `short` is the
    // name used on the portfolio page.
    items: [
        {
            id: 'hire',
            short: 'Hire',
            title: 'Machinery hire',
            body: 'Cranes, earthmoving plant, forklifts, access platforms and trucks, for a day or for the whole project.',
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
            body: 'Large cranes arrive in pieces. We build them on your site and take them down at the end.',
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
    lines: ['استأجر الآلة.', 'والباقي *علينا.*'],
    intro: 'التوصيل والتركيب والصيانة تأتي كلها مع الآلة، من فريق واحد وفي عقد واحد.',
    note: 'عرض سعر واحد يشمل ما يحتاجه عملك من هذه الخدمات.',
    items: [
        {
            id: 'hire',
            short: 'التأجير',
            title: 'تأجير المعدات',
            body: 'رافعات ومعدات حفر ورافعات شوكية ومنصات عمل مرتفعة وشاحنات، ليوم واحد أو لمدة المشروع كله.',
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
            body: 'الرافعات الكبيرة تصل قطعًا. نركّبها في موقعك ونفكّكها عند انتهاء العمل.',
        },
        {
            id: 'maintenance',
            short: 'الصيانة',
            title: 'الصيانة والأعطال',
            body: 'صيانة في الموقع وخط أعطال يُرَد عليه ليلًا ونهارًا، وآلة بديلة إذا طال الإصلاح.',
        },
    ],
};
