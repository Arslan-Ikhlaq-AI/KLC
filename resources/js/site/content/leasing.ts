/**
 * The leasing page: the four hire terms, the scale the planner is dragged
 * along, who brings what, and the words for both languages.
 *
 * PLACEHOLDER TERMS. Every figure and condition in this file was written
 * to fill the page: the rate steps, the hours covered, the notice periods,
 * the lead times, the replacement cover and the answers to the questions.
 * They follow common practice for plant hire in the UAE, but they are not
 * KLC's agreed terms. Check each one against the real hire agreement
 * before the site goes live.
 */

export type TermId = 'daily' | 'weekly' | 'monthly' | 'long-term';

export const TERM_IDS: TermId[] = ['daily', 'weekly', 'monthly', 'long-term'];

/**
 * What a working day costs on each term, against the daily rate (100).
 * The planner draws its bars from these and words the saving from them.
 */
export const TERM_RATE: Record<TermId, number> = {
    daily: 100,
    weekly: 85,
    monthly: 65,
    'long-term': 55,
};

/**
 * How many stops each term has on the planner's scale: 1 to 6 days,
 * 1 to 3 weeks, 1 to 11 months, then 12, 18, 24 and 36 months. The names
 * of the stops are in the copy below, in the same order.
 */
const TERM_STOPS: Record<TermId, number> = {
    daily: 6,
    weekly: 3,
    monthly: 11,
    'long-term': 4,
};

/** The term each stop on the scale falls under, shortest hire first. */
export const STOPS: TermId[] = TERM_IDS.flatMap((id) =>
    Array.from({ length: TERM_STOPS[id] }, () => id),
);

/** How many stops a term covers, for the brackets under the scale. */
export const termSpan = (id: TermId): number => TERM_STOPS[id];

/** The stop the scale goes to when a term is chosen by name. */
export const TERM_START: Record<TermId, number> = {
    daily: 0,
    weekly: 6,
    // Three months: the usual hire on a building site.
    monthly: 11,
    'long-term': 20,
};

/** Where the scale rests when the page opens. */
export const DEFAULT_STOP = TERM_START.monthly;

/** The percentage a term's working day is below the daily rate. */
export const termSaving = (id: TermId): number => 100 - TERM_RATE[id];

/** The two ways to hire: with KLC's operator, or the machine alone. */
export type HireMode = 'crewed' | 'bare';

type Side = 'ours' | 'yours';

/**
 * Who provides each part of a hire, in both ways of hiring. The parts
 * whose side differs between the two are the ones that change hands when
 * the switch is thrown.
 */
export const COVER: { id: CoverId; crewed: Side; bare: Side }[] = [
    { id: 'machine', crewed: 'ours', bare: 'ours' },
    { id: 'operator', crewed: 'ours', bare: 'yours' },
    { id: 'checks', crewed: 'ours', bare: 'yours' },
    { id: 'timesheet', crewed: 'ours', bare: 'yours' },
    { id: 'service', crewed: 'ours', bare: 'ours' },
    { id: 'breakdown', crewed: 'ours', bare: 'ours' },
    { id: 'insurance', crewed: 'ours', bare: 'ours' },
    { id: 'ground', crewed: 'yours', bare: 'yours' },
    { id: 'passes', crewed: 'yours', bare: 'yours' },
    { id: 'fuel', crewed: 'yours', bare: 'yours' },
    { id: 'supervisor', crewed: 'yours', bare: 'yours' },
];

export type CoverId =
    | 'machine'
    | 'operator'
    | 'checks'
    | 'timesheet'
    | 'service'
    | 'breakdown'
    | 'insurance'
    | 'ground'
    | 'passes'
    | 'fuel'
    | 'supervisor';

/**
 * Rows of the term sheet the planner repeats beside its scale. The rate
 * row is worded by the planner itself, so it stays on one line.
 */
export const PLANNER_ROWS = ['rate', 'hours', 'invoiced', 'notice'];

/**
 * The steps of a hire during which hire is charged: from the machine
 * reaching site (the third) until it is off-hired (the fourth).
 */
export const HIRE_STEPS = [2, 3];

export const leasingEn = {
    label: 'Leasing',
    description:
        'Hire a crane or machine by the day, week, month or year. See what each term covers, how the day rate steps down, who brings what, and how a hire runs from order to off-hire.',
    hero: {
        // The heading: the first line stands, and the second is "by" and
        // then one of the four words, rolling. "title" is the same
        // heading as one sentence.
        lead: 'Hire a crane',
        by: 'by the',
        words: ['day.', 'week.', 'month.', 'year.'],
        title: 'Hire a crane by the day, week, month or year.',
        intro: 'Four hire terms, from a single shift to a machine that stays for the whole project. The longer it stays, the less each working day costs.',
        panel: 'The four hire terms',
    },
    // One entry per term, in the order of TERM_IDS.
    terms: [
        {
            id: 'daily',
            name: 'Daily',
            span: '1 to 6 days',
            line: 'Single lifts, deliveries and shutdown shifts.',
            quote: 'Quote a daily hire',
            next: 'Need it for seven days or more? The weekly rate applies.',
        },
        {
            id: 'weekly',
            name: 'Weekly',
            span: '1 to 4 weeks',
            line: 'Short packages and phased site work.',
            quote: 'Quote a weekly hire',
            next: 'From one month the monthly rate takes over.',
        },
        {
            id: 'monthly',
            name: 'Monthly',
            span: '1 to 11 months',
            line: 'The standard for construction programmes.',
            quote: 'Quote a monthly hire',
            next: 'Sign for twelve months and the long-term rate is fixed for the whole term.',
        },
        {
            id: 'long-term',
            name: 'Long-term',
            span: '12 months +',
            line: 'Dedicated machines for major projects.',
            quote: 'Quote a long-term hire',
            next: 'The lowest day rate we offer, held for the full term.',
        },
    ],
    // Marks the monthly term, the usual one on site.
    flag: 'Site standard',
    planner: {
        label: 'Term planner',
        lines: ['How long do you', '*need it?*'],
        intro: 'Drag the scale to the length of your hire. You will see the term it falls under and what that does to the day rate.',
        length: 'Hire length',
        chart: 'Each bar is the rate for one working day, against the daily rate.',
        base: 'Daily rate',
        less: '{n}% less a day',
        lower: 'About {n}% lower',
        term: 'Your term',
        note: 'Typical steps, not a price list. The step for your machine is on your quotation.',
    },
    // The stops along the scale, as a figure and its unit, in the order
    // of STOPS: six of days, three of weeks, eleven of months, four more.
    stops: [
        ['1', 'day'],
        ['2', 'days'],
        ['3', 'days'],
        ['4', 'days'],
        ['5', 'days'],
        ['6', 'days'],
        ['1', 'week'],
        ['2', 'weeks'],
        ['3', 'weeks'],
        ['1', 'month'],
        ['2', 'months'],
        ['3', 'months'],
        ['4', 'months'],
        ['5', 'months'],
        ['6', 'months'],
        ['7', 'months'],
        ['8', 'months'],
        ['9', 'months'],
        ['10', 'months'],
        ['11', 'months'],
        ['12', 'months'],
        ['18', 'months'],
        ['24', 'months'],
        ['36', 'months'],
    ],
    sheet: {
        label: 'The terms, side by side',
        lines: ['What each term', '*comes with.*'],
        intro: 'The same machine and the same crew on every term. What changes is how the hire is measured, invoiced and ended.',
        corner: 'Term',
        // One value per term, in the order of TERM_IDS. {n} in the rate
        // row is filled from TERM_RATE.
        rows: [
            {
                id: 'rate',
                label: 'Typical day rate',
                values: [
                    'The daily rate',
                    'About {n}% lower',
                    'About {n}% lower',
                    'About {n}% lower, fixed for the term',
                ],
            },
            {
                id: 'hours',
                label: 'Hours covered',
                values: [
                    '10 a shift',
                    '60 a week',
                    '260 a month',
                    '260 a month',
                ],
            },
            {
                id: 'minimum',
                label: 'Minimum charge',
                values: [
                    'One shift',
                    'One week',
                    'One month',
                    'The agreed term',
                ],
            },
            {
                id: 'invoiced',
                label: 'Invoiced',
                values: [
                    'When the job is done',
                    'Every week',
                    'Every month',
                    'Every month',
                ],
            },
            {
                id: 'notice',
                label: 'Notice to end the hire',
                values: ['None', '24 hours', '7 days', '30 days'],
            },
            {
                id: 'lead',
                label: 'Usually on site',
                values: [
                    'In 1 to 3 days',
                    'In 2 to 4 days',
                    'In 3 to 7 days',
                    'On the date you plan',
                ],
            },
            {
                id: 'servicing',
                label: 'Servicing',
                values: [
                    'Before it leaves the yard',
                    'Before it leaves the yard',
                    'On site, to a schedule',
                    'On site, planned for the term',
                ],
            },
            {
                id: 'cover',
                label: 'Replacement if a repair runs long',
                values: [
                    'When one is free',
                    'When one is free',
                    'Yes',
                    'Yes, written into the contract',
                ],
            },
        ],
        note: 'Hours beyond those covered are charged by the hour at the same rate. Rates are quoted in dirhams before VAT.',
    },
    cover: {
        label: 'What the rate covers',
        lines: ['With our crew,', 'or *with yours.*'],
        intro: 'Every hire is priced as a list, so you can see who brings what before you sign. Switch between the two ways to hire and watch the list change hands.',
        switch: 'Way to hire',
        modes: { crewed: 'With operator', bare: 'Machine only' },
        ours: 'KLC brings',
        yours: 'You provide',
        items: {
            machine: 'The machine, inspected and certified',
            operator: 'A certified operator',
            checks: 'Daily checks and greasing',
            timesheet: 'The timesheet of hours worked',
            service: 'Servicing and repairs',
            breakdown: 'Breakdown response, day and night',
            insurance: 'Insurance on the machine',
            ground: 'Firm, level ground and clear access',
            passes: 'Site passes and inductions',
            fuel: 'Fuel, unless you add it to the hire',
            supervisor:
                'A lifting supervisor and signaller, unless you add ours',
        },
        note: 'Cranes always go out with a KLC operator. Earthmoving plant, forklifts and trucks can be hired either way.',
        extrasLabel: 'Add to any hire',
        extras: [
            'Riggers and signallers',
            'A lifting supervisor',
            'Lift plan and method statement',
            'Slings, shackles and spreader beams',
            'Fuel supply',
            'Transport, permits and escorts',
            'A second operator for night shifts',
        ],
    },
    run: {
        label: 'How a hire runs',
        lines: ['From the order', 'to *off-hire.*'],
        intro: 'Five steps, and one piece of paper at each. Hire is charged only while the machine is on your site.',
        charged: 'Hire charged',
        steps: [
            {
                title: 'Confirm the order',
                body: 'Sign the quotation or send your purchase order. New customers add a trade licence and VAT certificate. The machine is reserved for you the same day.',
                paper: 'Signed quotation or LPO',
            },
            {
                title: 'We mobilise',
                body: 'Transport, permits and escorts are booked. The machine’s inspection certificate, insurance and operator’s papers reach you before it does, ready for your gate pass.',
                paper: 'Certificate pack',
            },
            {
                title: 'On hire',
                body: 'The hire starts when the machine reaches site ready to work. The operator keeps a timesheet and your site representative signs it each day.',
                paper: 'Daily timesheet',
            },
            {
                title: 'Extend, swap or stop',
                body: 'Running over? Tell the desk and the machine stays. Need a bigger one? We swap it. Finished? Give the notice for your term and the hire ends.',
                paper: 'Off-hire notice',
            },
            {
                title: 'Off site and invoiced',
                body: 'We collect the machine. Invoices follow the signed timesheets, so every hour billed is one your site has agreed.',
                paper: 'Invoice with timesheets',
            },
        ],
    },
    faq: {
        label: 'Leasing questions',
        lines: ['The small print,', 'in *plain words.*'],
        items: [
            {
                q: 'What counts as a day?',
                a: 'One shift of up to 10 hours on site, with the operator’s one-hour break inside it. Hours beyond that are charged by the hour at the same rate.',
            },
            {
                q: 'When does the hire start and stop?',
                a: 'It starts when the machine reaches your site ready to work and stops when you off-hire it. Transport to and from site is its own line on the quotation, not hire time.',
            },
            {
                q: 'What if the job runs longer than planned?',
                a: 'Tell the desk before the term ends and the machine stays. If the extra time takes the hire into a longer term, the lower rate applies from that point.',
            },
            {
                q: 'Can I end a hire early?',
                a: 'Yes, with the notice shown for your term. A hire that ends early is re-priced at the term it actually ran for.',
            },
            {
                q: 'What happens if the machine breaks down?',
                a: 'Call the breakdown line, day or night. Hire is not charged while a machine is down through a fault of ours, and if the repair will take too long we send a replacement.',
            },
            {
                q: 'Who pays for fuel?',
                a: 'You do, unless you add fuel supply to the hire. Either way it is its own line on the quotation, never folded into the rate.',
            },
            {
                q: 'Do the rates include VAT?',
                a: 'No. Rates are quoted in dirhams before VAT, and 5% VAT is added on the invoice.',
            },
            {
                q: 'What do you need to open an account?',
                a: 'A copy of your trade licence, your VAT registration certificate and a purchase order or signed quotation. Credit terms are agreed after a short check; until then, hires are paid in advance.',
            },
        ],
    },
    cta: {
        lines: ['Tell us the term.', '*We price it.*'],
        body: 'Send the brief today and get a priced proposal for the term you need, with every cost on its own line.',
    },
};

export type LeasingCopy = typeof leasingEn;

export const leasingAr: LeasingCopy = {
    label: 'التأجير',
    description:
        'استأجر رافعة أو آلة باليوم أو بالأسبوع أو بالشهر أو بالسنة. تعرّف على ما تشمله كل مدة، وكيف ينخفض السعر اليومي كلما طالت، ومن يوفّر ماذا، وكيف يسير الإيجار من الطلب حتى إنهائه.',
    hero: {
        // In Arabic "by the" is part of each word.
        lead: 'استأجر رافعة',
        by: '',
        words: ['باليوم.', 'بالأسبوع.', 'بالشهر.', 'بالسنة.'],
        title: 'استأجر رافعة باليوم أو بالأسبوع أو بالشهر أو بالسنة.',
        intro: 'أربع مدد للإيجار، من مناوبة واحدة إلى آلة تبقى معك طوال المشروع. كلما طالت المدة انخفضت تكلفة يوم العمل.',
        panel: 'مدد الإيجار الأربع',
    },
    terms: [
        {
            id: 'daily',
            name: 'يومي',
            span: '1 – 6 أيام',
            line: 'للرفعات المنفردة والتوريدات ومناوبات الإيقاف.',
            quote: 'اطلب سعر الإيجار اليومي',
            next: 'تحتاجها سبعة أيام أو أكثر؟ يُطبَّق السعر الأسبوعي.',
        },
        {
            id: 'weekly',
            name: 'أسبوعي',
            span: '1 – 4 أسابيع',
            line: 'للأعمال القصيرة والمراحل المتتابعة.',
            quote: 'اطلب سعر الإيجار الأسبوعي',
            next: 'ابتداءً من شهر واحد يُطبَّق السعر الشهري.',
        },
        {
            id: 'monthly',
            name: 'شهري',
            span: '1 – 11 شهرًا',
            line: 'الخيار المعتمد لبرامج الإنشاءات.',
            quote: 'اطلب سعر الإيجار الشهري',
            next: 'وقّع لاثني عشر شهرًا فيُثبَّت السعر طويل الأمد طوال المدة.',
        },
        {
            id: 'long-term',
            name: 'طويل الأمد',
            span: '12 شهرًا فأكثر',
            line: 'آلات مخصصة للمشاريع الكبرى.',
            quote: 'اطلب سعر الإيجار طويل الأمد',
            next: 'أقل سعر يومي لدينا، ثابت طوال المدة.',
        },
    ],
    flag: 'المعتمد في المواقع',
    planner: {
        label: 'مخطّط المدة',
        lines: ['كم من الوقت', '*تحتاجها؟*'],
        intro: 'اسحب المؤشر إلى مدة إيجارك. سترى المدة التي تندرج تحتها وأثرها على السعر اليومي.',
        length: 'مدة الإيجار',
        chart: 'كل عمود هو سعر يوم عمل واحد مقارنةً بالسعر اليومي.',
        base: 'السعر اليومي',
        less: 'أقل بـ {n}% في اليوم',
        lower: 'أقل بنحو {n}%',
        term: 'مدتك',
        note: 'نِسَب معتادة وليست قائمة أسعار. النسبة الخاصة بآلتك تجدها في عرض السعر.',
    },
    // Arabic counts one and two without a figure, so those stops are a
    // word and its qualifier instead of a figure and its unit.
    stops: [
        ['يوم', 'واحد'],
        ['يومان', ''],
        ['3', 'أيام'],
        ['4', 'أيام'],
        ['5', 'أيام'],
        ['6', 'أيام'],
        ['أسبوع', 'واحد'],
        ['أسبوعان', ''],
        ['3', 'أسابيع'],
        ['شهر', 'واحد'],
        ['شهران', ''],
        ['3', 'أشهر'],
        ['4', 'أشهر'],
        ['5', 'أشهر'],
        ['6', 'أشهر'],
        ['7', 'أشهر'],
        ['8', 'أشهر'],
        ['9', 'أشهر'],
        ['10', 'أشهر'],
        ['11', 'شهرًا'],
        ['12', 'شهرًا'],
        ['18', 'شهرًا'],
        ['24', 'شهرًا'],
        ['36', 'شهرًا'],
    ],
    sheet: {
        label: 'المدد جنبًا إلى جنب',
        lines: ['ما الذي تشمله', '*كل مدة.*'],
        intro: 'الآلة نفسها والطاقم نفسه في كل المدد. ما يتغيّر هو طريقة احتساب الإيجار وفوترته وإنهائه.',
        corner: 'المدة',
        rows: [
            {
                id: 'rate',
                label: 'السعر اليومي المعتاد',
                values: [
                    'السعر اليومي',
                    'أقل بنحو {n}%',
                    'أقل بنحو {n}%',
                    'أقل بنحو {n}%، ثابت طوال المدة',
                ],
            },
            {
                id: 'hours',
                label: 'الساعات المشمولة',
                values: [
                    '10 في المناوبة',
                    '60 في الأسبوع',
                    '260 في الشهر',
                    '260 في الشهر',
                ],
            },
            {
                id: 'minimum',
                label: 'الحد الأدنى للاحتساب',
                values: [
                    'مناوبة واحدة',
                    'أسبوع واحد',
                    'شهر واحد',
                    'المدة المتفق عليها',
                ],
            },
            {
                id: 'invoiced',
                label: 'الفوترة',
                values: ['عند انتهاء العمل', 'كل أسبوع', 'كل شهر', 'كل شهر'],
            },
            {
                id: 'notice',
                label: 'الإشعار لإنهاء الإيجار',
                values: ['لا يلزم', '24 ساعة', '7 أيام', '30 يومًا'],
            },
            {
                id: 'lead',
                label: 'الوصول إلى الموقع عادةً',
                values: [
                    'خلال يوم إلى 3 أيام',
                    'خلال يومين إلى 4 أيام',
                    'خلال 3 إلى 7 أيام',
                    'في التاريخ الذي تحدده',
                ],
            },
            {
                id: 'servicing',
                label: 'الصيانة',
                values: [
                    'قبل الخروج من الساحة',
                    'قبل الخروج من الساحة',
                    'في الموقع وفق جدول',
                    'في الموقع ومخططة لكامل المدة',
                ],
            },
            {
                id: 'cover',
                label: 'آلة بديلة إذا طال الإصلاح',
                values: [
                    'عند توفّر واحدة',
                    'عند توفّر واحدة',
                    'نعم',
                    'نعم، بنصّ العقد',
                ],
            },
        ],
        note: 'الساعات الزائدة على المشمولة تُحتسب بالساعة وبالسعر نفسه. الأسعار بالدرهم قبل ضريبة القيمة المضافة.',
    },
    cover: {
        label: 'ما يشمله السعر',
        lines: ['بطاقمنا', 'أو *بطاقمك.*'],
        intro: 'يُسعَّر كل إيجار في بنود واضحة، فتعرف من يوفّر ماذا قبل التوقيع. بدّل بين طريقتَي الإيجار وشاهد البنود تنتقل.',
        switch: 'طريقة الإيجار',
        modes: { crewed: 'مع مشغّل', bare: 'الآلة فقط' },
        ours: 'توفّره KLC',
        yours: 'توفّره أنت',
        items: {
            machine: 'الآلة، مفحوصة ومعتمدة',
            operator: 'مشغّل معتمد',
            checks: 'الفحص اليومي والتشحيم',
            timesheet: 'سجل ساعات العمل',
            service: 'الصيانة والإصلاحات',
            breakdown: 'الاستجابة للأعطال ليلًا ونهارًا',
            insurance: 'التأمين على الآلة',
            ground: 'أرض ثابتة ومستوية ومدخل سالك',
            passes: 'تصاريح الدخول والتعريف بالموقع',
            fuel: 'الوقود، ما لم تُضفه إلى الإيجار',
            supervisor: 'مشرف رفع ومُؤشِّر، ما لم تُضف طاقمنا',
        },
        note: 'تخرج الرافعات دائمًا مع مشغّل من KLC. أما معدات الحفر والرافعات الشوكية والشاحنات فتُؤجَّر بالطريقتين.',
        extrasLabel: 'أضف إلى أي إيجار',
        extras: [
            'عمال ربط ومؤشِّرون',
            'مشرف رفع',
            'خطة رفع وبيان طريقة العمل',
            'حبال ومشابك وعوارض توزيع',
            'توريد الوقود',
            'النقل والتصاريح والمرافقة',
            'مشغّل ثانٍ للمناوبات الليلية',
        ],
    },
    run: {
        label: 'كيف يسير الإيجار',
        lines: ['من الطلب', 'حتى *إنهاء الإيجار.*'],
        intro: 'خمس خطوات، ولكل خطوة ورقتها. ولا يُحتسب الإيجار إلا والآلة في موقعك.',
        charged: 'يُحتسب الإيجار',
        steps: [
            {
                title: 'أكّد الطلب',
                body: 'وقّع عرض السعر أو أرسل أمر الشراء. يضيف العملاء الجدد الرخصة التجارية وشهادة ضريبة القيمة المضافة. تُحجز الآلة لك في اليوم نفسه.',
                paper: 'عرض سعر موقّع أو أمر شراء',
            },
            {
                title: 'نجهّز الآلة',
                body: 'نحجز النقل والتصاريح والمرافقة. تصلك شهادة فحص الآلة وتأمينها وأوراق المشغّل قبل وصولها، جاهزة لتصريح الدخول.',
                paper: 'ملف الشهادات',
            },
            {
                title: 'بدء الإيجار',
                body: 'يبدأ الإيجار عند وصول الآلة إلى الموقع جاهزة للعمل. يدوّن المشغّل سجل الساعات ويوقّعه ممثل موقعك كل يوم.',
                paper: 'سجل الساعات اليومي',
            },
            {
                title: 'مدّد أو بدّل أو أوقف',
                body: 'تأخّر العمل؟ أبلغ قسم التأجير وتبقى الآلة. تحتاج آلة أكبر؟ نبدّلها. انتهيت؟ أرسل الإشعار المحدد لمدتك وينتهي الإيجار.',
                paper: 'إشعار إنهاء الإيجار',
            },
            {
                title: 'الإخلاء والفاتورة',
                body: 'نستلم الآلة من الموقع. تصدر الفواتير وفق السجلات الموقّعة، فكل ساعة مفوترة وافق عليها موقعك.',
                paper: 'فاتورة مع السجلات',
            },
        ],
    },
    faq: {
        label: 'أسئلة التأجير',
        lines: ['الشروط', '*بكلمات واضحة.*'],
        items: [
            {
                q: 'ما الذي يُحتسب يومًا؟',
                a: 'مناوبة واحدة حتى 10 ساعات في الموقع، تتخللها ساعة استراحة للمشغّل. ما زاد على ذلك يُحتسب بالساعة وبالسعر نفسه.',
            },
            {
                q: 'متى يبدأ الإيجار ومتى ينتهي؟',
                a: 'يبدأ عند وصول الآلة إلى موقعك جاهزة للعمل، وينتهي عند إشعارك بإنهائه. النقل إلى الموقع ومنه بند مستقل في عرض السعر وليس من مدة الإيجار.',
            },
            {
                q: 'ماذا لو طال العمل أكثر من المخطط؟',
                a: 'أبلغ قسم التأجير قبل انتهاء المدة وتبقى الآلة. وإذا أدخل الوقت الإضافي الإيجار في مدة أطول، يُطبَّق السعر الأقل من تلك اللحظة.',
            },
            {
                q: 'هل يمكنني إنهاء الإيجار مبكرًا؟',
                a: 'نعم، بالإشعار المحدد لمدتك. الإيجار الذي ينتهي مبكرًا يُعاد تسعيره وفق المدة التي استمر فيها فعلًا.',
            },
            {
                q: 'ماذا يحدث إذا تعطلت الآلة؟',
                a: 'اتصل بخط الأعطال ليلًا أو نهارًا. لا يُحتسب الإيجار أثناء توقف الآلة بسبب عطل من جهتنا، وإذا طال الإصلاح نرسل آلة بديلة.',
            },
            {
                q: 'من يدفع ثمن الوقود؟',
                a: 'أنت، ما لم تُضف توريد الوقود إلى الإيجار. وفي الحالتين هو بند مستقل في عرض السعر، لا يُدمج في السعر.',
            },
            {
                q: 'هل تشمل الأسعار ضريبة القيمة المضافة؟',
                a: 'لا. الأسعار بالدرهم قبل الضريبة، وتُضاف ضريبة القيمة المضافة بنسبة 5% في الفاتورة.',
            },
            {
                q: 'ما المطلوب لفتح حساب؟',
                a: 'نسخة من الرخصة التجارية وشهادة التسجيل في ضريبة القيمة المضافة وأمر شراء أو عرض سعر موقّع. تُحدَّد شروط الائتمان بعد مراجعة قصيرة، وحتى ذلك الحين يُدفع الإيجار مقدمًا.',
            },
        ],
    },
    cta: {
        lines: ['أخبرنا بالمدة.', '*ونحن نسعّرها.*'],
        body: 'أرسل التفاصيل اليوم واحصل على عرض مسعّر للمدة التي تحتاجها، مع كل تكلفة في بند مستقل.',
    },
};
