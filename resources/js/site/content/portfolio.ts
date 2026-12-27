/**
 * The portfolio page: the companies that rent machines from KLC, and the
 * page's words in both languages.
 *
 * The companies are the ones named on KLC's own website (kliftline.com)
 * and in the list the owner sent on 27 December 2026. Only a company's
 * line of work is given: which machines each one rented, where and when is
 * not on file, so nothing here says so. The pictures are stock and show
 * the kind of work, not the companies' own sites (public/media/CREDITS.md,
 * storage/app/portfolio/tools/clients.py).
 */

export type Client = {
    id: string;
    /** As the company writes it; the same in both languages. */
    name: string;
};

/** In the order they are listed. `id` also names the picture, img/cl-<id>. */
export const CLIENTS: Client[] = [
    { id: 'trojan', name: 'Trojan Construction' },
    { id: 'shaanxi', name: 'Shaanxi Construction' },
    { id: 'keller', name: 'Keller Grundbau' },
    { id: 'bauer', name: 'Bauer International' },
    { id: 'azizi', name: 'Azizi Developments' },
    { id: 'al-nasr', name: 'Al Nasr' },
    { id: 'gotech', name: 'Gotech Construction' },
    { id: 'team', name: 'Team Engineering Enterprises' },
    { id: 'contech', name: 'Contech Precast' },
    { id: 'sandid', name: 'Sandid Transport' },
    { id: 'smart-zone', name: 'Smart Zone Machinery Rental' },
];

/** The machines at the foot of the page: a picture and a part of the fleet page. */
export const SITE_MACHINES = [
    { id: 'lifting', image: 'lift' },
    { id: 'earthmoving', image: 'earth' },
    { id: 'handling', image: 'yard' },
    { id: 'transport', image: 'tip' },
] as const;

export const portfolioEn = {
    label: 'Portfolio',
    description:
        'The companies that rent their machines from KLC, and the industries they work in across the United Arab Emirates.',
    hero: {
        lines: ['The companies', '*we work with.*'],
        intro: 'Contractors, foundation specialists, developers and transport companies across the Emirates rent their machines from KLC.',
    },
    clients: {
        label: 'Our clients',
        lines: ['They build.', '*We equip.*'],
        intro: 'Companies that have rented cranes and machinery from us.',
        note: 'Pictures show the type of work, not the companies’ own sites.',
        trades: {
            trojan: 'Building and infrastructure',
            shaanxi: 'Building construction',
            keller: 'Ground engineering',
            bauer: 'Foundations',
            azizi: 'Property development',
            'al-nasr': 'Contracting',
            gotech: 'Construction',
            team: 'Engineering',
            contech: 'Precast concrete',
            sandid: 'Transport',
            'smart-zone': 'Machinery rental',
        } as Record<string, string>,
    },
    industries: {
        label: 'Industries',
        lines: ['The industries', '*we work for.*'],
        intro: 'Different sites, one rental desk. Choose an industry to see what we send there.',
        action: 'Get a quote',
    },
    machines: {
        lines: ['What goes out', '*to their sites.*'],
        link: 'See every machine',
        items: {
            lifting: { name: 'Lifting', body: 'Mobile and crawler cranes' },
            earthmoving: {
                name: 'Earthmoving',
                body: 'Excavators, loaders and rollers',
            },
            handling: {
                name: 'Handling & access',
                body: 'Forklifts, telehandlers and lifts',
            },
            transport: {
                name: 'Transport',
                body: 'Tippers, low beds and tankers',
            },
        },
    },
    cta: {
        lines: ['Your site', '*could be next.*'],
        body: 'Tell us the job, the site and the dates. We will come back with the machines it needs and one price.',
    },
};

export type PortfolioCopy = typeof portfolioEn;

export const portfolioAr: PortfolioCopy = {
    label: 'أعمالنا',
    description:
        'الشركات التي تستأجر معداتها من KLC، والقطاعات التي تعمل فيها في أنحاء الإمارات العربية المتحدة.',
    hero: {
        lines: ['الشركات', '*التي نعمل معها.*'],
        intro: 'مقاولون ومتخصصون في الأساسات ومطوّرون وشركات نقل في أنحاء الإمارات يستأجرون معداتهم من KLC.',
    },
    clients: {
        label: 'عملاؤنا',
        lines: ['هم يبنون،', '*ونحن نجهّز.*'],
        intro: 'شركات استأجرت منا الرافعات والمعدات.',
        note: 'الصور توضح نوع العمل، وليست من مواقع هذه الشركات.',
        trades: {
            trojan: 'المباني والبنية التحتية',
            shaanxi: 'إنشاء المباني',
            keller: 'هندسة التربة',
            bauer: 'الأساسات',
            azizi: 'التطوير العقاري',
            'al-nasr': 'المقاولات',
            gotech: 'الإنشاءات',
            team: 'الأعمال الهندسية',
            contech: 'الخرسانة مسبقة الصب',
            sandid: 'النقل',
            'smart-zone': 'تأجير المعدات',
        },
    },
    industries: {
        label: 'القطاعات',
        lines: ['القطاعات', '*التي نخدمها.*'],
        intro: 'مواقع مختلفة وقسم تأجير واحد. اختر قطاعًا لترى ما نرسله إليه.',
        action: 'اطلب عرض سعر',
    },
    machines: {
        lines: ['ما الذي نرسله', '*إلى مواقعهم.*'],
        link: 'شاهد كل المعدات',
        items: {
            lifting: { name: 'الرفع', body: 'رافعات متحركة وزاحفة' },
            earthmoving: {
                name: 'الحفر والتسوية',
                body: 'حفارات ولوادر ومداحل',
            },
            handling: {
                name: 'المناولة والعمل على ارتفاع',
                body: 'رافعات شوكية وتلسكوبية ومنصات',
            },
            transport: {
                name: 'النقل',
                body: 'قلابات ومقطورات منخفضة وصهاريج',
            },
        },
    },
    cta: {
        lines: ['موقعك', '*قد يكون التالي.*'],
        body: 'أخبرنا بالعمل والموقع والتواريخ، ونعود إليك بالآلات التي يحتاجها وبسعر واحد.',
    },
};
