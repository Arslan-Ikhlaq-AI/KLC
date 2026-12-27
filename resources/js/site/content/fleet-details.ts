import type { Locale } from '@/site/i18n';

/** A short name and the sentence or two that explains it. */
type Point = [name: string, text: string];

export type FleetDetails = {
    /** A second paragraph under the machine's introduction. */
    about: string;
    /** How the machine does its work, in the order it does it. */
    how: Point[];
    types: Point[];
    options: Point[];
    /** What to know, or tell us, to get the right one. */
    choose: string[];
};

/**
 * The longer text of each machine's page, by the slugs of fleet.ts. It
 * describes the kind of machine in general, not a stock list: figures are
 * typical ones, and what is sent is confirmed on the quotation.
 */
const details: Record<string, Record<Locale, FleetDetails>> = {
    'mobile-cranes': {
        en: {
            about: 'The boom is telescopic: it travels folded inside itself and slides out on site. That is why one crane can lift at several places in a single day, and why it is usually the first crane to consider for a short job.',
            how: [
                [
                    'It drives in and sets up',
                    'The crane arrives on its own wheels. Four outriggers slide out and lift it off its tyres, so the weight goes into the ground through wide pads.',
                ],
                [
                    'Counterweight goes on',
                    'Steel weights are fitted at the back to balance the load. Larger cranes bring theirs on separate trucks.',
                ],
                [
                    'The boom extends and lifts',
                    'Hydraulic cylinders push the boom sections out and raise them. A winch lowers the hook, and the whole upper part turns to place the load.',
                ],
            ],
            types: [
                [
                    'Truck crane',
                    'A crane on a truck chassis. Fast on the highway and economical for lifts on firm, level ground.',
                ],
                [
                    'All-terrain crane',
                    'More axles, and steering on most of them. It handles highways, tight corners and rougher sites, and covers the largest sizes.',
                ],
            ],
            options: [
                [
                    'Jib',
                    'A lighter extension on the tip of the boom, for more height or to reach over a roof edge.',
                ],
                [
                    'Extra counterweight',
                    'Lets the same crane lift more when the load is far away.',
                ],
                [
                    'Outrigger mats',
                    'Spread the load on asphalt, sand or ground with services below.',
                ],
                [
                    'Lifting gear',
                    'Slings, shackles and spreader beams to suit the load. Ask for them with the crane.',
                ],
            ],
            choose: [
                'The weight of the load, with its lifting gear',
                'The height it has to reach',
                'The distance from the crane to where the load lands',
                'The space to park and open the outriggers',
            ],
        },
        ar: {
            about: 'الذراع تلسكوبي: ينتقل مطويًا داخل بعضه ثم يمتد في الموقع. لذلك تستطيع رافعة واحدة العمل في أكثر من مكان في اليوم نفسه، وهي عادةً أول ما يُنظر إليه للأعمال القصيرة.',
            how: [
                [
                    'تصل وتُثبَّت',
                    'تصل الرافعة على عجلاتها. تمتد أربع دعامات جانبية وترفعها عن إطاراتها، فينتقل الوزن إلى الأرض عبر قواعد عريضة.',
                ],
                [
                    'تُركَّب أثقال الموازنة',
                    'تُثبَّت أوزان فولاذية في الخلف لموازنة الحمولة. وتُنقل أثقال الرافعات الكبيرة على شاحنات منفصلة.',
                ],
                [
                    'يمتد الذراع ويرفع',
                    'تدفع الأسطوانات الهيدروليكية أجزاء الذراع وترفعها، وينزل الخطاف بواسطة ونش، ثم يدور الجزء العلوي لوضع الحمولة في مكانها.',
                ],
            ],
            types: [
                [
                    'رافعة محمولة على شاحنة',
                    'رافعة على هيكل شاحنة. سريعة على الطرق واقتصادية للرفع على أرض صلبة مستوية.',
                ],
                [
                    'رافعة لجميع التضاريس',
                    'محاور أكثر ومعظمها قابل للتوجيه. تناسب الطرق السريعة والمنعطفات الضيقة والمواقع الأصعب، وتشمل أكبر الأحجام.',
                ],
            ],
            options: [
                [
                    'ذراع إضافي',
                    'امتداد أخف في طرف الذراع لزيادة الارتفاع أو الوصول خلف حافة السطح.',
                ],
                [
                    'أثقال موازنة إضافية',
                    'تمكّن الرافعة نفسها من رفع وزن أكبر عندما تكون الحمولة بعيدة.',
                ],
                [
                    'ألواح للدعامات',
                    'توزّع الحمل على الأسفلت أو الرمل أو فوق الخدمات المدفونة.',
                ],
                [
                    'معدات التعليق',
                    'حبال وأقفال وعوارض توزيع تناسب الحمولة. اطلبها مع الرافعة.',
                ],
            ],
            choose: [
                'وزن الحمولة مع معدات التعليق',
                'الارتفاع المطلوب',
                'المسافة من الرافعة إلى مكان إنزال الحمولة',
                'المساحة المتاحة للوقوف وفتح الدعامات',
            ],
        },
    },
    'rough-terrain-cranes': {
        en: {
            about: 'A rough terrain crane has two axles, large tyres and one cab for both driving and lifting. It is short enough to turn inside a crowded plot. It is slow on the road, so it normally arrives on a trailer and then stays.',
            how: [
                [
                    'It arrives on a trailer',
                    'A low bed brings it to the gate. From there it moves around the site under its own power.',
                ],
                [
                    'Big tyres carry it over soft ground',
                    'Four-wheel drive gives it grip, and turning all four wheels lets it swing around tightly or move sideways like a crab.',
                ],
                [
                    'It lifts on outriggers or on tyres',
                    'On outriggers it gives its full capacity. On its tyres it can carry a smaller load slowly from one place to another.',
                ],
            ],
            types: [
                [
                    'Compact, 25 – 50 t',
                    'For pipe racks, plant rooms and plots where space is short.',
                ],
                [
                    'Mid-size, 50 – 80 t',
                    'The usual choice for steelwork and general lifting on industrial sites.',
                ],
                [
                    'Large, 80 – 130 t',
                    'For heavier pieces and longer reach on ground a road crane cannot use.',
                ],
            ],
            options: [
                [
                    'Fly jib',
                    'Folds out from the boom for more height on light loads.',
                ],
                [
                    'Second winch',
                    'Runs a second hook, useful for turning a load upright.',
                ],
                ['Outrigger mats', 'Needed on loose sand or filled ground.'],
            ],
            choose: [
                'The heaviest load and how far away it will be set down',
                'What the ground is: sand, gravel or compacted fill',
                'Whether the crane must move with the load on the hook',
                'How long it will stay on site',
            ],
        },
        ar: {
            about: 'لهذه الرافعة محوران وإطارات كبيرة ومقصورة واحدة للقيادة والرفع. قصرها يسمح لها بالدوران داخل المواقع المزدحمة. وهي بطيئة على الطرق، لذلك تصل عادةً على مقطورة ثم تبقى في الموقع.',
            how: [
                [
                    'تصل على مقطورة',
                    'تنقلها مقطورة منخفضة إلى البوابة، ثم تتحرك داخل الموقع بقوتها الذاتية.',
                ],
                [
                    'إطارات كبيرة للأرض اللينة',
                    'يمنحها الدفع الرباعي التماسك، ويسمح توجيه العجلات الأربع بالدوران في مساحة ضيقة أو التحرك جانبيًا.',
                ],
                [
                    'ترفع على الدعامات أو الإطارات',
                    'تعطي قدرتها الكاملة على الدعامات. وعلى الإطارات تستطيع نقل حمولة أصغر ببطء من مكان إلى آخر.',
                ],
            ],
            types: [
                [
                    'مدمجة، 25 – 50 طنًا',
                    'لحوامل الأنابيب وغرف المعدات والمواقع الضيقة.',
                ],
                [
                    'متوسطة، 50 – 80 طنًا',
                    'الخيار المعتاد للهياكل الفولاذية والرفع العام في المواقع الصناعية.',
                ],
                [
                    'كبيرة، 80 – 130 طنًا',
                    'للقطع الأثقل والمدى الأبعد على أرض لا تصلح لرافعات الطرق.',
                ],
            ],
            options: [
                [
                    'ذراع إضافي قابل للطي',
                    'يُفتح من الذراع الرئيسي لزيادة الارتفاع مع الأحمال الخفيفة.',
                ],
                [
                    'ونش ثانٍ',
                    'يشغّل خطافًا ثانيًا، ويفيد عند إيقاف الحمولة عموديًا.',
                ],
                ['ألواح للدعامات', 'ضرورية على الرمل السائب أو أرض الردم.'],
            ],
            choose: [
                'أثقل حمولة ومسافة إنزالها',
                'نوع الأرض: رمل أو حصى أو ردم مدموك',
                'هل يجب أن تتحرك الرافعة والحمولة معلّقة',
                'مدة بقائها في الموقع',
            ],
        },
    },
    'crawler-cranes': {
        en: {
            about: 'The boom is a steel lattice, which is far lighter than a solid boom of the same length. Less weight in the boom means more is left for the load. The tracks spread the crane’s own weight, so it can work without outriggers.',
            how: [
                [
                    'It is built on site',
                    'The base, tracks, boom sections and counterweight come on trailers and are assembled, usually with a smaller crane helping. This can take from a day to more than a week.',
                ],
                [
                    'Tracks carry the weight',
                    'Two wide tracks replace wheels and outriggers. On firm, level ground the crane can travel with a load on the hook.',
                ],
                [
                    'Ropes do the lifting',
                    'Winches and wire ropes raise both the boom and the load, which suits repeated heavy lifts over a long programme.',
                ],
            ],
            types: [
                [
                    'Lattice boom',
                    'The standard form, for the heaviest loads and the longest booms.',
                ],
                [
                    'Luffing jib',
                    'A second boom that hinges at the top of the first, to reach up and then over a tall structure.',
                ],
                [
                    'Telescopic crawler',
                    'A sliding boom on tracks. It is quicker to set up, in smaller sizes, and good for foundation work.',
                ],
            ],
            options: [
                [
                    'Boom length',
                    'Sections are added or left out to match the height of the job.',
                ],
                [
                    'Heavy-lift attachment',
                    'Extra counterweight behind the crane, on models that take it, for the largest loads.',
                ],
                [
                    'Crane mats',
                    'Timber or steel mats under the tracks where the ground is weak.',
                ],
            ],
            choose: [
                'The heaviest lift and the longest reach in the programme',
                'How many weeks or months it is needed',
                'Room to lay out and assemble the boom',
                'The ground bearing capacity, if it has been tested',
            ],
        },
        ar: {
            about: 'الذراع شبكي من الفولاذ، وهو أخف بكثير من ذراع مصمت بالطول نفسه، فتبقى قدرة أكبر للحمولة. وتوزّع الجنازير وزن الرافعة فتعمل دون دعامات جانبية.',
            how: [
                [
                    'تُجمَّع في الموقع',
                    'تصل القاعدة والجنازير وأجزاء الذراع والأثقال على مقطورات وتُركَّب عادةً بمساعدة رافعة أصغر. قد يستغرق ذلك من يوم إلى أكثر من أسبوع.',
                ],
                [
                    'الجنازير تحمل الوزن',
                    'جنزيران عريضان بدل العجلات والدعامات. على أرض صلبة مستوية تستطيع الرافعة التحرك والحمولة معلّقة.',
                ],
                [
                    'الرفع بالحبال الفولاذية',
                    'ترفع الأوناش والحبال الذراع والحمولة معًا، وهذا يناسب الرفع الثقيل المتكرر في المشاريع الطويلة.',
                ],
            ],
            types: [
                ['ذراع شبكي', 'الشكل الأساسي لأثقل الأحمال وأطول الأذرع.'],
                [
                    'ذراع متغير الزاوية',
                    'ذراع ثانٍ مفصلي في أعلى الأول، للصعود ثم الوصول فوق منشأة عالية.',
                ],
                [
                    'زاحفة تلسكوبية',
                    'ذراع منزلق على جنازير. أسرع في التجهيز وبأحجام أصغر، وتناسب أعمال الأساسات.',
                ],
            ],
            options: [
                ['طول الذراع', 'تُضاف الأجزاء أو تُزال حسب ارتفاع العمل.'],
                [
                    'ملحق الرفع الثقيل',
                    'أثقال إضافية خلف الرافعة في الموديلات التي تقبلها، لأكبر الأحمال.',
                ],
                [
                    'ألواح للرافعة',
                    'ألواح خشبية أو فولاذية تحت الجنازير حيث الأرض ضعيفة.',
                ],
            ],
            choose: [
                'أثقل رفعة وأبعد مدى في المشروع',
                'عدد الأسابيع أو الأشهر المطلوبة',
                'المساحة المتاحة لفرد الذراع وتركيبه',
                'قدرة تحمّل الأرض إن كانت مختبرة',
            ],
        },
    },
    excavators: {
        en: {
            about: 'The upper body turns a full circle on its tracks, so the machine can dig in front and load a truck behind it without moving. Changing the tool at the end of the arm turns the same excavator into a breaker, a grab or a trimming machine.',
            how: [
                [
                    'The tracks hold it steady',
                    'Steel tracks spread the weight and give the machine a firm base on sand, clay or broken ground.',
                ],
                [
                    'Boom, arm and bucket dig',
                    'Three sets of hydraulic cylinders work like a shoulder, elbow and wrist. The bucket is pushed down, pulled in and curled full.',
                ],
                [
                    'It swings and loads',
                    'The body turns, the bucket opens over the truck, and the machine swings back for the next cut.',
                ],
            ],
            types: [
                [
                    '20 – 25 t',
                    'The all-rounder. Trenches, foundations and general digging on most building sites.',
                ],
                [
                    '30 – 36 t',
                    'Bigger bucket and deeper reach, for basements and for filling trucks quickly.',
                ],
                [
                    '40 – 50 t',
                    'For mass excavation and hard ground, where volume matters most.',
                ],
                [
                    'Long reach',
                    'A longer boom and a smaller bucket, for slopes, canals and deep or distant digging.',
                ],
            ],
            options: [
                [
                    'Digging bucket',
                    'Narrow for trenches, wide for bulk soil, reinforced for rock.',
                ],
                [
                    'Hydraulic breaker',
                    'A hammer for rock, concrete and old foundations.',
                ],
                [
                    'Grading bucket',
                    'A wide, smooth edge for trimming slopes and cleaning the base.',
                ],
                ['Grab', 'Picks up stone, scrap and demolition waste.'],
            ],
            choose: [
                'How deep and how wide the dig is',
                'Whether there is rock, and how much',
                'How many trucks it has to keep loaded',
                'Height limits, cables or walls near the work',
            ],
        },
        ar: {
            about: 'يدور الجزء العلوي دورة كاملة فوق الجنازير، فتحفر الآلة أمامها وتحمّل شاحنة خلفها دون أن تتحرك. وبتغيير الأداة في طرف الذراع تصبح الحفارة نفسها كسّارة أو كلّابًا أو آلة تسوية.',
            how: [
                [
                    'الجنازير تثبّتها',
                    'توزّع الجنازير الفولاذية الوزن وتمنح الآلة قاعدة ثابتة على الرمل أو الطين أو الأرض المكسّرة.',
                ],
                [
                    'الذراع والجاروف يحفران',
                    'تعمل ثلاث مجموعات من الأسطوانات الهيدروليكية كالكتف والمرفق والمعصم، فيُدفع الجاروف إلى الأسفل ثم يُسحب ويُملأ.',
                ],
                [
                    'تدور وتحمّل',
                    'يدور الجسم ويُفرغ الجاروف فوق الشاحنة ثم تعود الآلة للحفرة التالية.',
                ],
            ],
            types: [
                [
                    '20 – 25 طنًا',
                    'الأكثر استخدامًا. للخنادق والأساسات والحفر العام في معظم مواقع البناء.',
                ],
                [
                    '30 – 36 طنًا',
                    'جاروف أكبر ومدى أعمق، للأقبية وتحميل الشاحنات بسرعة.',
                ],
                [
                    '40 – 50 طنًا',
                    'للحفريات الكبيرة والأرض الصلبة حيث الكمية هي الأهم.',
                ],
                [
                    'ذراع طويل',
                    'ذراع أطول وجاروف أصغر، للميول والقنوات والحفر العميق أو البعيد.',
                ],
            ],
            options: [
                ['جاروف حفر', 'ضيق للخنادق، وعريض للتربة، ومقوّى للصخور.'],
                [
                    'كسّارة هيدروليكية',
                    'مطرقة للصخور والخرسانة والأساسات القديمة.',
                ],
                ['جاروف تسوية', 'حافة عريضة ملساء لتشذيب الميول وتنظيف القاع.'],
                ['كلّاب', 'يلتقط الحجارة والخردة ومخلفات الهدم.'],
            ],
            choose: [
                'عمق الحفر وعرضه',
                'وجود الصخور وكميتها',
                'عدد الشاحنات المطلوب تحميلها',
                'حدود الارتفاع والكابلات والجدران القريبة',
            ],
        },
    },
    bulldozers: {
        en: {
            about: 'A bulldozer puts all its weight and engine power behind one blade. It is the machine for moving soil over short distances, up to about 100 metres. Beyond that, a loader and trucks are usually cheaper.',
            how: [
                [
                    'The tracks grip',
                    'Long steel tracks with raised bars bite into the ground, so the machine can push hard without spinning.',
                ],
                [
                    'The blade cuts and pushes',
                    'The blade is lowered to shave off a layer, and the soil rolls ahead of it to where it is needed.',
                ],
                [
                    'It spreads and levels',
                    'With the blade slightly raised, the dozer lays the soil out in even layers, ready for the roller.',
                ],
            ],
            types: [
                [
                    '15 – 20 t',
                    'For spreading fill, shaping platforms and finishing work.',
                ],
                [
                    '20 – 30 t',
                    'For general clearing and pushing on roads and large plots.',
                ],
                [
                    '30 – 40 t',
                    'For heavy cutting, ripping and moving large volumes.',
                ],
            ],
            options: [
                ['Straight blade', 'For cutting and for accurate levelling.'],
                [
                    'Angled blade',
                    'Turns to one side, to push soil off the line of a road or fill a trench.',
                ],
                [
                    'U-shaped blade',
                    'Curved sides hold more loose soil on each pass.',
                ],
                [
                    'Ripper',
                    'Steel teeth at the back that break hard ground before the blade moves it.',
                ],
                [
                    'Wide tracks',
                    'Lower ground pressure for soft sand and wet areas.',
                ],
            ],
            choose: [
                'The area to clear or level',
                'How far the soil has to be pushed',
                'How hard the ground is, and whether it needs ripping',
                'The final level required, and how accurate it must be',
            ],
        },
        ar: {
            about: 'تضع الجرافة كل وزنها وقوة محركها خلف شفرة واحدة. وهي الآلة المناسبة لنقل التربة لمسافات قصيرة حتى نحو 100 متر. وبعد ذلك يكون اللودر مع الشاحنات أوفر عادةً.',
            how: [
                [
                    'الجنازير تتمسك بالأرض',
                    'جنازير فولاذية طويلة ذات نتوءات تنغرس في الأرض، فتدفع الآلة بقوة دون انزلاق.',
                ],
                [
                    'الشفرة تقطع وتدفع',
                    'تُنزل الشفرة لكشط طبقة من التربة، فتتدحرج أمامها إلى المكان المطلوب.',
                ],
                [
                    'تفرش وتسوّي',
                    'برفع الشفرة قليلًا تفرش الجرافة التربة في طبقات متساوية جاهزة للدمك.',
                ],
            ],
            types: [
                ['15 – 20 طنًا', 'لفرش الردم وتشكيل المنصات وأعمال الإنهاء.'],
                [
                    '20 – 30 طنًا',
                    'للتنظيف والدفع العام في الطرق والأراضي الكبيرة.',
                ],
                [
                    '30 – 40 طنًا',
                    'للقطع الثقيل وتفكيك الأرض الصلبة ونقل الكميات الكبيرة.',
                ],
            ],
            options: [
                ['شفرة مستقيمة', 'للقطع والتسوية الدقيقة.'],
                [
                    'شفرة مائلة',
                    'تدور إلى جانب واحد لإبعاد التربة عن مسار الطريق أو ردم خندق.',
                ],
                [
                    'شفرة على شكل U',
                    'جوانبها المنحنية تحمل تربة سائبة أكثر في كل مرة.',
                ],
                [
                    'كاسحة صخور',
                    'أسنان فولاذية في الخلف تفكك الأرض الصلبة قبل أن تنقلها الشفرة.',
                ],
                [
                    'جنازير عريضة',
                    'ضغط أقل على الأرض للرمل الناعم والمناطق الرطبة.',
                ],
            ],
            choose: [
                'المساحة المطلوب تنظيفها أو تسويتها',
                'مسافة دفع التربة',
                'صلابة الأرض وحاجتها إلى التفكيك',
                'المنسوب النهائي ودقته المطلوبة',
            ],
        },
    },
    'wheel-loaders-graders': {
        en: {
            about: 'These are two different machines. The loader moves loose material with a large front bucket. The grader shapes the surface with a long blade under its body. You can rent either one alone, or both for the same job.',
            how: [
                [
                    'The loader fills and carries',
                    'It drives into the stockpile, curls the bucket back and carries the load to a truck or hopper. It bends in the middle, so it turns tightly.',
                ],
                [
                    'The grader cuts and shapes',
                    'Its blade sits between the front and rear wheels, which smooths out bumps. The blade can be raised, tilted, turned and moved sideways.',
                ],
                [
                    'Together they finish a layer',
                    'The loader brings the material, the grader spreads it to level, and a roller follows to compact it.',
                ],
            ],
            types: [
                [
                    'Loader, 2.5 – 3.5 m³',
                    'For general sites, loading standard trucks and feeding small plants.',
                ],
                [
                    'Loader, 4 – 5 m³',
                    'For quarries, batching plants and high daily volumes.',
                ],
                [
                    'Motor grader, 12 ft blade',
                    'For site roads, car parks and platforms.',
                ],
                [
                    'Motor grader, 14 ft blade',
                    'For highways and wide areas, with fewer passes.',
                ],
            ],
            options: [
                [
                    'Rock bucket',
                    'A stronger loader bucket with teeth, for stone and hard material.',
                ],
                [
                    'Forks',
                    'Turn the loader into a handler for pallets and pipe.',
                ],
                [
                    'Ripper or scarifier',
                    'Teeth on the grader that loosen a hard surface before it is cut.',
                ],
                [
                    'Level control',
                    'Laser or satellite guidance for fine tolerances, where available.',
                ],
            ],
            choose: [
                'Whether you need the loader, the grader or both',
                'The material: sand, aggregate, topsoil or rock',
                'The height of the trucks being loaded',
                'The width and length of the area to grade',
            ],
        },
        ar: {
            about: 'هاتان آلتان مختلفتان. ينقل اللودر المواد السائبة بجاروف أمامي كبير، وتشكّل الممهدة السطح بشفرة طويلة أسفل جسمها. يمكنك استئجار إحداهما أو كلتيهما للعمل نفسه.',
            how: [
                [
                    'اللودر يملأ وينقل',
                    'يتقدم نحو الركام ويسحب الجاروف إلى الخلف وينقل الحمولة إلى شاحنة أو قادوس. وهو ينثني من الوسط فيدور في مساحة ضيقة.',
                ],
                [
                    'الممهدة تقطع وتشكّل',
                    'تقع شفرتها بين العجلات الأمامية والخلفية، فتزيل التموجات. ويمكن رفع الشفرة وإمالتها وتدويرها وتحريكها جانبيًا.',
                ],
                [
                    'معًا تكتمل الطبقة',
                    'يحضر اللودر المواد، وتفرشها الممهدة على المنسوب، ثم تدمكها المدحلة.',
                ],
            ],
            types: [
                [
                    'لودر 2.5 – 3.5 م³',
                    'للمواقع العامة وتحميل الشاحنات المعتادة وتغذية المحطات الصغيرة.',
                ],
                [
                    'لودر 4 – 5 م³',
                    'للمحاجر ومحطات الخلط والكميات اليومية الكبيرة.',
                ],
                ['ممهدة بشفرة 12 قدمًا', 'لطرق المواقع والمواقف والمنصات.'],
                [
                    'ممهدة بشفرة 14 قدمًا',
                    'للطرق السريعة والمساحات الواسعة بعدد مرات أقل.',
                ],
            ],
            options: [
                ['جاروف صخور', 'جاروف أقوى بأسنان للحجارة والمواد الصلبة.'],
                ['شوك', 'يحوّل اللودر إلى آلة مناولة للمنصات والأنابيب.'],
                ['أسنان تفكيك', 'أسنان على الممهدة تفكك السطح الصلب قبل قطعه.'],
                [
                    'التحكم بالمنسوب',
                    'توجيه بالليزر أو الأقمار الصناعية للدقة العالية، حيثما توفر.',
                ],
            ],
            choose: [
                'هل تحتاج اللودر أم الممهدة أم كليهما',
                'نوع المادة: رمل أو ركام أو تربة أو صخور',
                'ارتفاع الشاحنات المطلوب تحميلها',
                'عرض المساحة المطلوب تسويتها وطولها',
            ],
        },
    },
    'backhoe-loaders': {
        en: {
            about: 'It has a loading bucket at the front and a digging arm at the back, with a seat that turns to face either one. On a small job it saves renting a separate excavator and loader.',
            how: [
                [
                    'It drives to the job',
                    'With rubber tyres and road speed, it can move between nearby sites by itself.',
                ],
                [
                    'Legs go down and the arm digs',
                    'Two stabiliser legs steady the machine while the rear arm digs a trench or a pit.',
                ],
                [
                    'It turns around and tidies up',
                    'The front bucket pushes the soil back, loads a truck or carries sand and blocks around the site.',
                ],
            ],
            types: [
                [
                    'Standard arm',
                    'Digs to around 4.5 m, enough for most cable, water and drainage trenches.',
                ],
                [
                    'Extending arm',
                    'The arm slides out for a deeper dig, up to around 6 m, or a longer reach.',
                ],
            ],
            options: [
                [
                    'Trench buckets',
                    'Different widths, so you dig only as much as the pipe or cable needs.',
                ],
                [
                    'Hydraulic breaker',
                    'For asphalt, concrete and patches of rock.',
                ],
                [
                    '4-in-1 front bucket',
                    'Opens like a jaw to load, grab, push and level.',
                ],
                ['Pallet forks', 'For moving blocks, bags and pipe.'],
            ],
            choose: [
                'The depth and width of the trench',
                'Whether you have to break asphalt or concrete first',
                'How many places it has to work in each day',
                'The space on site to open the stabiliser legs',
            ],
        },
        ar: {
            about: 'لها جاروف تحميل في الأمام وذراع حفر في الخلف، ومقعد يدور لمواجهة أي منهما. وفي الأعمال الصغيرة توفّر عليك استئجار حفارة ولودر منفصلين.',
            how: [
                [
                    'تقود إلى العمل',
                    'بإطاراتها المطاطية وسرعتها على الطريق تنتقل بنفسها بين المواقع القريبة.',
                ],
                [
                    'تنزل الدعامات ويحفر الذراع',
                    'تثبّت دعامتان الآلة بينما يحفر الذراع الخلفي خندقًا أو حفرة.',
                ],
                [
                    'تستدير وتنظّف',
                    'يعيد الجاروف الأمامي التربة أو يحمّل شاحنة أو ينقل الرمل والطابوق داخل الموقع.',
                ],
            ],
            types: [
                [
                    'ذراع قياسي',
                    'يحفر حتى نحو 4.5 م، وهو كافٍ لمعظم خنادق الكابلات والمياه والصرف.',
                ],
                [
                    'ذراع قابل للتمديد',
                    'ينزلق الذراع لحفر أعمق حتى نحو 6 م أو للوصول إلى مدى أبعد.',
                ],
            ],
            options: [
                [
                    'جواريف خنادق',
                    'عروض مختلفة لتحفر بقدر ما يحتاجه الأنبوب أو الكابل فقط.',
                ],
                ['كسّارة هيدروليكية', 'للأسفلت والخرسانة والصخور المتفرقة.'],
                [
                    'جاروف أمامي متعدد الوظائف',
                    'يفتح كالفك للتحميل والالتقاط والدفع والتسوية.',
                ],
                ['شوك منصات', 'لنقل الطابوق والأكياس والأنابيب.'],
            ],
            choose: [
                'عمق الخندق وعرضه',
                'الحاجة إلى تكسير الأسفلت أو الخرسانة أولًا',
                'عدد أماكن العمل في اليوم',
                'المساحة المتاحة لفتح الدعامات',
            ],
        },
    },
    'road-rollers': {
        en: {
            about: 'Loose soil settles over time and cracks whatever is built on it. A roller presses the air out layer by layer, so the ground is firm before the next layer goes down. The right roller depends on the material more than on the size of the site.',
            how: [
                [
                    'The layer is spread and damped',
                    'Soil is laid in thin layers, often 15 to 30 cm, with enough water for the grains to lock together.',
                ],
                [
                    'The drum presses and shakes',
                    'The weight of the drum pushes down while vibration moves the grains closer together.',
                ],
                [
                    'It repeats until it is firm',
                    'The roller makes several overlapping passes, then the layer is tested before the next one is laid.',
                ],
            ],
            types: [
                [
                    'Single drum',
                    'One steel drum in front and tyres behind. For soil, sand and road base.',
                ],
                [
                    'Tandem',
                    'Steel drums front and back. For a smooth finish on asphalt.',
                ],
                [
                    'Pneumatic tyre',
                    'Rows of rubber tyres that knead and seal the surface of asphalt and base layers.',
                ],
                [
                    'Small, around 3 t',
                    'For footpaths, trenches and edges where a large roller will not fit.',
                ],
            ],
            options: [
                ['Smooth drum', 'For sand, gravel and asphalt.'],
                [
                    'Padfoot drum',
                    'A drum with raised pads, for clay and sticky soil.',
                ],
                [
                    'Vibration on or off',
                    'Switched off near buildings, bridges and buried services.',
                ],
                [
                    'Drum water spray',
                    'Keeps hot asphalt from sticking to the drum.',
                ],
            ],
            choose: [
                'The material: sand, clay, road base or asphalt',
                'The thickness of each layer',
                'The width of the road or trench',
                'Buildings or services that vibration could harm',
            ],
        },
        ar: {
            about: 'تهبط التربة السائبة مع الوقت فيتشقق ما بُني فوقها. تطرد المدحلة الهواء طبقة بعد طبقة لتصبح الأرض صلبة قبل الطبقة التالية. واختيارها يعتمد على نوع المادة أكثر من مساحة الموقع.',
            how: [
                [
                    'تُفرش الطبقة وتُرطَّب',
                    'تُفرش التربة في طبقات رقيقة، غالبًا بين 15 و30 سم، مع ماء كافٍ لتتماسك الحبيبات.',
                ],
                [
                    'الأسطوانة تضغط وتهتز',
                    'يضغط وزن الأسطوانة إلى الأسفل بينما يقرّب الاهتزاز الحبيبات من بعضها.',
                ],
                [
                    'تتكرر حتى تتماسك',
                    'تمرّ المدحلة عدة مرات متداخلة، ثم تُختبر الطبقة قبل فرش التالية.',
                ],
            ],
            types: [
                [
                    'أسطوانة واحدة',
                    'أسطوانة فولاذية في الأمام وإطارات في الخلف. للتربة والرمل وطبقات الأساس.',
                ],
                [
                    'أسطوانة مزدوجة',
                    'أسطوانتان في الأمام والخلف. لسطح أسفلت أملس.',
                ],
                [
                    'إطارات هوائية',
                    'صفوف من الإطارات المطاطية تعجن سطح الأسفلت وطبقات الأساس وتغلقه.',
                ],
                [
                    'صغيرة، نحو 3 أطنان',
                    'للأرصفة والخنادق والحواف التي لا تتسع لمدحلة كبيرة.',
                ],
            ],
            options: [
                ['أسطوانة ملساء', 'للرمل والحصى والأسفلت.'],
                ['أسطوانة ذات نتوءات', 'للطين والتربة اللزجة.'],
                [
                    'تشغيل الاهتزاز أو إيقافه',
                    'يُوقف قرب المباني والجسور والخدمات المدفونة.',
                ],
                ['رش الماء على الأسطوانة', 'يمنع التصاق الأسفلت الساخن بها.'],
            ],
            choose: [
                'نوع المادة: رمل أو طين أو طبقة أساس أو أسفلت',
                'سماكة كل طبقة',
                'عرض الطريق أو الخندق',
                'المباني أو الخدمات التي قد يضرها الاهتزاز',
            ],
        },
    },
    forklifts: {
        en: {
            about: 'A forklift is rated for a load held close to its mast. The longer the load, or the higher it goes, the less it can lift. So the size of the load matters as much as its weight.',
            how: [
                [
                    'Forks slide under the load',
                    'Two steel forks go under a pallet, a crate or a bundle and are set apart to suit its width.',
                ],
                [
                    'The mast lifts and tilts back',
                    'Hydraulics raise the forks, and a slight tilt towards the machine keeps the load from slipping.',
                ],
                [
                    'The rear weight balances it',
                    'A heavy counterweight at the back holds the machine level. Rear-wheel steering lets it turn in narrow spaces.',
                ],
            ],
            types: [
                [
                    '3 – 5 t',
                    'For pallets, warehouse loading and everyday yard work.',
                ],
                ['7 – 10 t', 'For steel, timber, machinery and heavy crates.'],
                [
                    '12 – 16 t',
                    'For pipe bundles, concrete pieces and heavy industrial loads.',
                ],
            ],
            options: [
                [
                    'Side shift',
                    'Moves the forks left or right without moving the machine, for exact placing.',
                ],
                ['Fork extensions', 'Longer forks for deep or bulky loads.'],
                [
                    'Tall mast',
                    'More lifting height for racks and stacked goods.',
                ],
                ['Low mast', 'Fits inside containers and under low doors.'],
            ],
            choose: [
                'The weight, length and width of the load',
                'The highest point it has to be placed',
                'Whether the work is indoors or outdoors: these run on diesel',
                'The surface, door height and width of the aisles',
            ],
        },
        ar: {
            about: 'تُحدَّد قدرة الرافعة الشوكية لحمولة قريبة من الصاري. وكلما زاد طول الحمولة أو ارتفاعها قلّ ما يمكن رفعه. لذلك فأبعاد الحمولة مهمة بقدر وزنها.',
            how: [
                [
                    'الشوك يدخل تحت الحمولة',
                    'تدخل شوكتان فولاذيتان تحت منصة أو صندوق أو حزمة، وتُضبط المسافة بينهما حسب العرض.',
                ],
                [
                    'الصاري يرفع ويميل للخلف',
                    'ترفع الهيدروليكا الشوك، ويمنع الميل البسيط نحو الآلة انزلاق الحمولة.',
                ],
                [
                    'الوزن الخلفي يوازنها',
                    'يحفظ ثقل كبير في الخلف توازن الآلة، ويسمح توجيه العجلات الخلفية بالدوران في مساحات ضيقة.',
                ],
            ],
            types: [
                [
                    '3 – 5 أطنان',
                    'للمنصات وتحميل المستودعات وأعمال الساحات اليومية.',
                ],
                ['7 – 10 أطنان', 'للفولاذ والأخشاب والآلات والصناديق الثقيلة.'],
                [
                    '12 – 16 طنًا',
                    'لحزم الأنابيب والقطع الخرسانية والأحمال الصناعية الثقيلة.',
                ],
            ],
            options: [
                [
                    'إزاحة جانبية',
                    'تحرّك الشوك يمينًا أو يسارًا دون تحريك الآلة لوضع أدق.',
                ],
                ['امتدادات للشوك', 'شوك أطول للأحمال العميقة أو كبيرة الحجم.'],
                ['صارٍ مرتفع', 'ارتفاع رفع أكبر للأرفف والبضائع المكدّسة.'],
                ['صارٍ منخفض', 'يدخل الحاويات ويمر تحت الأبواب المنخفضة.'],
            ],
            choose: [
                'وزن الحمولة وطولها وعرضها',
                'أعلى نقطة لوضعها',
                'هل العمل داخلي أم خارجي، فهي تعمل بالديزل',
                'نوع الأرضية وارتفاع الأبواب وعرض الممرات',
            ],
        },
    },
    'skid-steer-loaders': {
        en: {
            about: 'The wheels do not steer. Instead, the machine turns by driving one side faster than the other, so it can spin on the spot. That makes it the usual choice for basements, courtyards and narrow streets.',
            how: [
                [
                    'Each side drives separately',
                    'With one side forward and the other in reverse, the machine turns within its own length.',
                ],
                [
                    'The arms lift in front',
                    'Two arms raise the bucket to tip into a small truck or a skip.',
                ],
                [
                    'Tools change quickly',
                    'A quick coupler holds the attachment, and the hydraulic lines power it. One machine can do several jobs in a day.',
                ],
            ],
            types: [
                [
                    'Compact, around 0.7 t',
                    'For indoor work, narrow gates and low ceilings.',
                ],
                [
                    'Standard, around 1 t',
                    'The common size for site cleaning, loading and landscaping.',
                ],
                [
                    'High lift, up to 1.3 t',
                    'The bucket stays further out at full height, for loading over the side of a truck.',
                ],
            ],
            options: [
                ['Bucket', 'For sand, soil and rubble.'],
                ['Sweeper', 'Cleans roads and slabs as it drives.'],
                ['Breaker', 'For thin concrete, tiles and kerbs.'],
                ['Auger', 'Drills holes for posts, fences and trees.'],
                ['Pallet forks', 'For blocks, bags and pallets.'],
            ],
            choose: [
                'The narrowest gate or door it must pass',
                'The ceiling height, if it works inside',
                'The floor surface, since turning can mark finished floors',
                'The attachments you need',
            ],
        },
        ar: {
            about: 'العجلات لا تتوجه يمينًا ويسارًا، بل تدور الآلة بتشغيل جانب أسرع من الآخر فتلتف في مكانها. لذلك هي الخيار المعتاد للأقبية والأفنية والشوارع الضيقة.',
            how: [
                [
                    'كل جانب يعمل منفصلًا',
                    'بتحريك جانب إلى الأمام والآخر إلى الخلف تدور الآلة ضمن طولها.',
                ],
                [
                    'الذراعان يرفعان في الأمام',
                    'يرفع ذراعان الجاروف لتفريغه في شاحنة صغيرة أو حاوية مخلفات.',
                ],
                [
                    'تبديل سريع للأدوات',
                    'تثبّت وصلة سريعة الملحق وتشغّله الخطوط الهيدروليكية، فتنجز آلة واحدة عدة أعمال في اليوم.',
                ],
            ],
            types: [
                [
                    'مدمجة، نحو 0.7 طن',
                    'للعمل الداخلي والبوابات الضيقة والأسقف المنخفضة.',
                ],
                [
                    'قياسية، نحو 1 طن',
                    'الحجم الشائع لتنظيف المواقع والتحميل وتنسيق الحدائق.',
                ],
                [
                    'رفع عالٍ، حتى 1.3 طن',
                    'يبقى الجاروف أبعد عند أقصى ارتفاع لتحميل الشاحنات من الجانب.',
                ],
            ],
            options: [
                ['جاروف', 'للرمل والتربة والأنقاض.'],
                ['مكنسة', 'تنظّف الطرق والأسطح أثناء السير.'],
                ['كسّارة', 'للخرسانة الرقيقة والبلاط وحواف الأرصفة.'],
                ['مثقاب', 'يحفر ثقوبًا للأعمدة والأسوار والأشجار.'],
                ['شوك منصات', 'للطابوق والأكياس والمنصات.'],
            ],
            choose: [
                'أضيق بوابة أو باب ستمر منه',
                'ارتفاع السقف إن كان العمل داخليًا',
                'نوع الأرضية، فالدوران قد يترك أثرًا على الأرضيات المنتهية',
                'الملحقات التي تحتاجها',
            ],
        },
    },
    telehandlers: {
        en: {
            about: 'It looks like a forklift with a telescopic arm. The arm reaches forward as well as up, so it can place a pallet inside an upper floor instead of only at its edge. The further it reaches out, the less it can carry.',
            how: [
                [
                    'It picks up like a forklift',
                    'The forks go under the pallet, and the arm stays short and low while the machine drives.',
                ],
                [
                    'The arm lifts and extends',
                    'The arm rises and slides out to go over scaffolding, a trench or a wall. Taller models use stabiliser legs for this.',
                ],
                [
                    'The load is set down level',
                    'The forks tilt to stay flat all the way up, and the arm pulls back once the load is resting.',
                ],
            ],
            types: [
                [
                    'Compact, around 6 – 7 m',
                    'For low buildings, farms and tight sites.',
                ],
                [
                    'Mid-height, around 13 – 14 m',
                    'For buildings of three to four floors.',
                ],
                [
                    'High reach, up to 17 m',
                    'For upper floors and façades, with stabiliser legs at the front.',
                ],
            ],
            options: [
                ['Forks', 'For pallets of block, tiles and plaster.'],
                ['Bucket', 'For sand, gravel and site cleaning.'],
                [
                    'Hook or jib',
                    'For hanging loads such as rebar and small beams.',
                ],
                [
                    'Work platform',
                    'For people working at height, only on machines approved for it.',
                ],
            ],
            choose: [
                'The weight of the heaviest pallet',
                'The floor height, and how far in the load must go',
                'The ground: sand, slope or finished surface',
                'The attachments you need',
            ],
        },
        ar: {
            about: 'تشبه الرافعة الشوكية لكن بذراع تلسكوبي. يمتد الذراع إلى الأمام وإلى الأعلى، فيضع المنصة داخل الطابق العلوي لا عند حافته فقط. وكلما امتد أبعد قلّت الحمولة الممكنة.',
            how: [
                [
                    'تلتقط كالرافعة الشوكية',
                    'يدخل الشوك تحت المنصة ويبقى الذراع قصيرًا ومنخفضًا أثناء السير.',
                ],
                [
                    'الذراع يرتفع ويمتد',
                    'يرتفع الذراع وينزلق ليتجاوز سقالة أو خندقًا أو جدارًا. وتستخدم الموديلات الأعلى دعامات تثبيت لذلك.',
                ],
                [
                    'تنزل الحمولة مستوية',
                    'يميل الشوك ليبقى أفقيًا طوال الرفع، ثم ينسحب الذراع بعد استقرار الحمولة.',
                ],
            ],
            types: [
                [
                    'مدمجة، نحو 6 – 7 م',
                    'للمباني المنخفضة والمزارع والمواقع الضيقة.',
                ],
                ['متوسطة، نحو 13 – 14 م', 'للمباني من ثلاثة إلى أربعة طوابق.'],
                [
                    'عالية، حتى 17 م',
                    'للطوابق العليا والواجهات، مع دعامات تثبيت أمامية.',
                ],
            ],
            options: [
                ['شوك', 'لمنصات الطابوق والبلاط والجبس.'],
                ['جاروف', 'للرمل والحصى وتنظيف الموقع.'],
                [
                    'خطاف أو ذراع',
                    'للأحمال المعلّقة مثل حديد التسليح والعوارض الصغيرة.',
                ],
                [
                    'منصة عمل',
                    'للأشخاص العاملين على ارتفاع، على الآلات المعتمدة لذلك فقط.',
                ],
            ],
            choose: [
                'وزن أثقل منصة',
                'ارتفاع الطابق ومدى إدخال الحمولة',
                'نوع الأرض: رمل أو ميل أو سطح منتهٍ',
                'الملحقات التي تحتاجها',
            ],
        },
    },
    'boom-scissor-lifts': {
        en: {
            about: 'Both lift people, not materials. The simple difference is direction. A scissor lift only goes straight up, with a wide platform. A boom lift has an arm, so it can also reach sideways and over things.',
            how: [
                [
                    'The platform has guard rails',
                    'Workers stand inside a railed platform with their tools. Every platform has a limit for people and weight together.',
                ],
                [
                    'It rises from the controls',
                    'The lift is controlled from the platform. Crossed steel arms push a scissor lift up; a boom lift raises and extends its arm.',
                ],
                [
                    'A second set stays at the base',
                    'Ground controls can bring the platform down if someone above needs help.',
                ],
            ],
            types: [
                [
                    'Scissor lift',
                    'Straight up, with room for several people and tools. Best for ceilings, ducts and long walls.',
                ],
                [
                    'Articulated boom',
                    'An arm with joints that bends up and over obstacles. Best around pipework and structures.',
                ],
                [
                    'Telescopic boom',
                    'A straight arm with the longest reach. Best for façades, steelwork and open sites.',
                ],
            ],
            options: [
                [
                    'Electric',
                    'Quiet and without exhaust, for indoor work and finished floors.',
                ],
                [
                    'Diesel, four-wheel drive',
                    'For outdoor sites and uneven ground.',
                ],
                [
                    'Non-marking tyres',
                    'Protect tiles, epoxy and polished concrete.',
                ],
                [
                    'Platform extension',
                    'A sliding deck on scissor lifts that gives extra reach at the edge.',
                ],
            ],
            choose: [
                'The height of the work, not only of the building',
                'Whether you can park directly below it',
                'How many people and what tools go up',
                'Indoors or outdoors, and the type of floor',
            ],
        },
        ar: {
            about: 'كلتاهما لرفع الأشخاص لا المواد. الفرق ببساطة هو الاتجاه: المنصة المقصية ترتفع عموديًا فقط بسطح واسع، والمنصة الذراعية لها ذراع فتصل أيضًا جانبيًا وفوق العوائق.',
            how: [
                [
                    'منصة بحواجز حماية',
                    'يقف العمال داخل منصة محاطة بحواجز مع أدواتهم. ولكل منصة حد لعدد الأشخاص والوزن معًا.',
                ],
                [
                    'ترتفع بالتحكم من المنصة',
                    'يُتحكم بالرفع من المنصة نفسها. تدفع أذرع فولاذية متقاطعة المنصة المقصية، وترفع الذراعية ذراعها وتمدّه.',
                ],
                [
                    'تحكم ثانٍ عند القاعدة',
                    'يمكن إنزال المنصة من الأرض إن احتاج من في الأعلى إلى المساعدة.',
                ],
            ],
            types: [
                [
                    'منصة مقصية',
                    'ارتفاع عمودي مع مساحة لعدة أشخاص وأدوات. الأنسب للأسقف والمجاري والجدران الطويلة.',
                ],
                [
                    'منصة ذراعية مفصلية',
                    'ذراع بمفاصل ينثني فوق العوائق. الأنسب حول الأنابيب والهياكل.',
                ],
                [
                    'منصة ذراعية تلسكوبية',
                    'ذراع مستقيم بأبعد مدى. الأنسب للواجهات والهياكل الفولاذية والمواقع المفتوحة.',
                ],
            ],
            options: [
                [
                    'كهربائية',
                    'هادئة ودون عادم، للعمل الداخلي والأرضيات المنتهية.',
                ],
                ['ديزل بدفع رباعي', 'للمواقع الخارجية والأرض غير المستوية.'],
                [
                    'إطارات لا تترك أثرًا',
                    'تحمي البلاط والإيبوكسي والخرسانة المصقولة.',
                ],
                [
                    'امتداد للمنصة',
                    'سطح منزلق في المنصات المقصية يمنح مدى إضافيًا عند الحافة.',
                ],
            ],
            choose: [
                'ارتفاع مكان العمل لا ارتفاع المبنى فقط',
                'هل يمكن الوقوف أسفله مباشرة',
                'عدد الأشخاص والأدوات المرفوعة',
                'داخلي أم خارجي ونوع الأرضية',
            ],
        },
    },
    'boom-trucks': {
        en: {
            about: 'A boom truck, often called a Hiab, replaces a flatbed and a small crane. It is the economical choice when a load has to be collected, moved and set down, and the lift itself is short and not very high.',
            how: [
                [
                    'It loads itself',
                    'Stabiliser legs go down, and the crane behind the cab picks the load up onto the deck.',
                ],
                [
                    'It drives to site',
                    'The crane folds away, the load is tied down, and the truck travels like any other.',
                ],
                [
                    'It places the load',
                    'The arm unfolds and sets the load beside the truck, over a wall or onto a low roof.',
                ],
            ],
            types: [
                [
                    'Folding arm',
                    'Bends like an elbow. It works in tight places and leaves the deck free.',
                ],
                [
                    'Straight telescopic boom',
                    'Lifts with a hook on a winch rope, for more height and for lowering loads.',
                ],
                [
                    'Light, 3 – 7 t',
                    'For cabins, signs, pallets and city deliveries.',
                ],
                [
                    'Heavy, 10 – 20 t',
                    'For generators, steel and heavier equipment.',
                ],
            ],
            options: [
                ['Deck length', '6 to 12 m, chosen by the length of the load.'],
                [
                    'Remote control',
                    'Lets the crane be worked from beside the load, where fitted.',
                ],
                [
                    'Lifting gear',
                    'Slings, chains, pallet forks or a block grab.',
                ],
            ],
            choose: [
                'The weight and size of the load',
                'How far from the truck it has to be placed',
                'The collection and delivery addresses',
                'Street width and any overhead cables',
            ],
        },
        ar: {
            about: 'شاحنة الرافعة، وتُعرف غالبًا باسم «هياب»، تغني عن شاحنة مسطحة ورافعة صغيرة. وهي الخيار الاقتصادي عندما تحتاج الحمولة إلى استلام ونقل وتنزيل ويكون الرفع قريبًا وغير مرتفع.',
            how: [
                [
                    'تحمّل نفسها',
                    'تنزل دعامات التثبيت وترفع الرافعة خلف المقصورة الحمولة إلى السطح.',
                ],
                [
                    'تسير إلى الموقع',
                    'تُطوى الرافعة وتُثبَّت الحمولة وتسير الشاحنة كأي شاحنة أخرى.',
                ],
                [
                    'تضع الحمولة',
                    'ينفتح الذراع ويضع الحمولة بجانب الشاحنة أو خلف جدار أو على سطح منخفض.',
                ],
            ],
            types: [
                [
                    'ذراع قابل للطي',
                    'ينثني كالمرفق. يعمل في الأماكن الضيقة ويترك السطح خاليًا.',
                ],
                [
                    'ذراع تلسكوبي مستقيم',
                    'يرفع بخطاف على حبل ونش، لارتفاع أكبر ولإنزال الأحمال.',
                ],
                [
                    'خفيفة، 3 – 7 أطنان',
                    'للكبائن واللوحات والمنصات والتوصيل داخل المدينة.',
                ],
                ['ثقيلة، 10 – 20 طنًا', 'للمولدات والفولاذ والمعدات الأثقل.'],
            ],
            options: [
                ['طول السطح', 'من 6 إلى 12 م حسب طول الحمولة.'],
                [
                    'تحكم عن بُعد',
                    'يتيح تشغيل الرافعة من جانب الحمولة، حيثما كان مركّبًا.',
                ],
                ['معدات التعليق', 'حبال وسلاسل وشوك منصات أو كلّاب للطابوق.'],
            ],
            choose: [
                'وزن الحمولة وأبعادها',
                'المسافة من الشاحنة إلى مكان الوضع',
                'عنوان الاستلام وعنوان التسليم',
                'عرض الشارع وأي كابلات علوية',
            ],
        },
    },
    'dump-trucks': {
        en: {
            about: 'The number of trucks matters more than the size of one. Too few and the excavator waits; too many and the trucks queue. Tell us the volume and the distance to the tip, and the number can be worked out from there.',
            how: [
                [
                    'It is loaded from above',
                    'An excavator or loader fills the open body in a few passes.',
                ],
                [
                    'It hauls with the load covered',
                    'The load is covered so that sand and stones stay in the body on public roads.',
                ],
                [
                    'The body tips',
                    'A hydraulic ram lifts the front of the body, the tailgate opens, and the load slides out in one go.',
                ],
            ],
            types: [
                [
                    '6×4 tipper',
                    'Three axles with two driven. The standard truck for roads and building sites.',
                ],
                [
                    'Tipper trailer',
                    'A longer body pulled by a tractor unit, for more volume over long road hauls. On request.',
                ],
            ],
            options: [
                ['Standard body', 'For sand, soil and aggregate.'],
                ['Rock body', 'Thicker steel for broken concrete and stone.'],
                ['Load cover', 'A sheet or net over the load for road travel.'],
            ],
            choose: [
                'The total volume to move, in cubic metres',
                'The material: sand, soil, rock or debris',
                'The distance to the tipping or delivery point',
                'The machine that will load the trucks',
            ],
        },
        ar: {
            about: 'عدد الشاحنات أهم من حجم الواحدة. إن قلّت انتظرت الحفارة، وإن زادت اصطفت الشاحنات. أخبرنا بالكمية والمسافة إلى مكان التفريغ ليُحسب العدد المناسب.',
            how: [
                [
                    'تُحمَّل من الأعلى',
                    'تملأ حفارة أو لودر الصندوق المفتوح في عدة مرات.',
                ],
                [
                    'تنقل والحمولة مغطاة',
                    'تُغطى الحمولة ليبقى الرمل والحجارة داخل الصندوق على الطرق العامة.',
                ],
                [
                    'الصندوق يميل',
                    'ترفع أسطوانة هيدروليكية مقدمة الصندوق ويُفتح الباب الخلفي فتنزل الحمولة دفعة واحدة.',
                ],
            ],
            types: [
                [
                    'قلاب 6×4',
                    'ثلاثة محاور اثنان منها للدفع. الشاحنة القياسية للطرق ومواقع البناء.',
                ],
                [
                    'مقطورة قلابة',
                    'صندوق أطول يجره رأس شاحنة، لكميات أكبر على المسافات الطويلة. عند الطلب.',
                ],
            ],
            options: [
                ['صندوق قياسي', 'للرمل والتربة والركام.'],
                ['صندوق صخور', 'فولاذ أسمك للخرسانة المكسّرة والحجارة.'],
                ['غطاء للحمولة', 'غطاء أو شبكة فوق الحمولة أثناء السير.'],
            ],
            choose: [
                'الكمية الكلية بالمتر المكعب',
                'نوع المادة: رمل أو تربة أو صخور أو أنقاض',
                'المسافة إلى مكان التفريغ أو التسليم',
                'الآلة التي ستحمّل الشاحنات',
            ],
        },
    },
    'low-bed-trailers': {
        en: {
            about: 'The deck sits close to the road, so a tall machine can pass under bridges and signs. It is how excavators, rollers and other slow machines get from one site to the next.',
            how: [
                [
                    'The route is checked first',
                    'The load’s height, width and weight decide the road, the permit and whether an escort is needed.',
                ],
                [
                    'The machine drives or is lifted on',
                    'Ramps let tracked and wheeled machines drive up. Other loads are placed by crane.',
                ],
                [
                    'It is chained and moved',
                    'Chains and binders hold the load at several points. Many axles share the weight along the road.',
                ],
            ],
            types: [
                [
                    'Three-axle low bed',
                    'For excavators, dozers and rollers of everyday size.',
                ],
                [
                    'Multi-axle low bed',
                    'Four to six axles, for heavier machines and transformers.',
                ],
                [
                    'Extendable trailer',
                    'The deck pulls out for long loads such as beams, vessels and boom sections.',
                ],
                [
                    'Removable gooseneck',
                    'The front detaches so machines drive on from ground level.',
                ],
            ],
            options: [
                [
                    'Loading ramps',
                    'For machines that move under their own power.',
                ],
                [
                    'Side extensions',
                    'Widen the deck for broad tracks and wide loads.',
                ],
                [
                    'Permits and escort',
                    'Arranged as part of the move when the load is oversize.',
                ],
            ],
            choose: [
                'The length, width, height and weight of the load',
                'The pick-up and delivery points',
                'Whether it can drive on, or needs a crane',
                'The date, and any limits on delivery hours',
            ],
        },
        ar: {
            about: 'سطح المقطورة قريب من الطريق، فتمر الآلة العالية تحت الجسور واللوحات. وبها تنتقل الحفارات والمداحل وغيرها من الآلات البطيئة من موقع إلى آخر.',
            how: [
                [
                    'يُفحص المسار أولًا',
                    'يحدد ارتفاع الحمولة وعرضها ووزنها الطريق والتصريح والحاجة إلى مرافقة.',
                ],
                [
                    'تصعد الآلة أو تُرفع',
                    'تسمح المنحدرات بصعود الآلات المجنزرة وذات العجلات، وتوضع الأحمال الأخرى برافعة.',
                ],
                [
                    'تُثبَّت ثم تُنقل',
                    'تثبّت السلاسل الحمولة من عدة نقاط، وتتقاسم المحاور المتعددة الوزن على الطريق.',
                ],
            ],
            types: [
                [
                    'مقطورة بثلاثة محاور',
                    'للحفارات والجرافات والمداحل بالأحجام المعتادة.',
                ],
                [
                    'مقطورة متعددة المحاور',
                    'من أربعة إلى ستة محاور للآلات الأثقل والمحولات.',
                ],
                [
                    'مقطورة قابلة للتمديد',
                    'يمتد السطح للأحمال الطويلة مثل العوارض والأوعية وأجزاء الأذرع.',
                ],
                [
                    'مقدمة قابلة للفصل',
                    'تنفصل المقدمة لتصعد الآلات من مستوى الأرض.',
                ],
            ],
            options: [
                ['منحدرات تحميل', 'للآلات التي تتحرك بقوتها الذاتية.'],
                [
                    'امتدادات جانبية',
                    'توسّع السطح للجنازير العريضة والأحمال الواسعة.',
                ],
                [
                    'التصاريح والمرافقة',
                    'تُرتَّب ضمن عملية النقل عندما تكون الحمولة استثنائية.',
                ],
            ],
            choose: [
                'طول الحمولة وعرضها وارتفاعها ووزنها',
                'نقطتا الاستلام والتسليم',
                'هل تصعد بنفسها أم تحتاج إلى رافعة',
                'الموعد وأي قيود على ساعات التسليم',
            ],
        },
    },
    'water-tankers': {
        en: {
            about: 'On dry ground, dust slows the work and bothers the neighbours, and dry soil will not compact properly. A tanker solves both. Tankers for drinking water are different from those for construction water, so tell us which you need.',
            how: [
                [
                    'It fills up',
                    'The tank is filled from a hydrant, a filling station or a pump, usually in a few minutes to half an hour.',
                ],
                [
                    'The pump gives the pressure',
                    'A pump driven by the truck pushes water to the spray bar or the hose. Plates inside the tank stop the water from surging.',
                ],
                [
                    'It sprays or delivers',
                    'The bar wets an even strip while the truck drives. The hose fills tanks or washes down a surface.',
                ],
            ],
            types: [
                [
                    '10 m³, around 2,200 gallons',
                    'Easier on narrow streets, small sites and short runs.',
                ],
                [
                    '15 m³, around 3,300 gallons',
                    'A middle size for general site use.',
                ],
                [
                    '20 m³, around 4,400 gallons',
                    'For long haul roads and large earthworks, with fewer refills.',
                ],
            ],
            options: [
                [
                    'Rear spray bar',
                    'Even water for dust control and compaction.',
                ],
                [
                    'Hose and nozzle',
                    'For curing concrete, cleaning and hard-to-reach places.',
                ],
                [
                    'Water cannon',
                    'Throws water further, for stockpiles and slopes. On request.',
                ],
                [
                    'Drinking-water tank',
                    'A separate clean tank for camps and offices. On request.',
                ],
            ],
            choose: [
                'What the water is for: dust, compaction or drinking',
                'The volume needed each day',
                'The nearest place to fill',
                'The length of road or the area to spray',
            ],
        },
        ar: {
            about: 'على الأرض الجافة يبطئ الغبار العمل ويزعج الجيران، ولا تُدمك التربة الجافة جيدًا. يحل الصهريج المشكلتين. وتختلف صهاريج مياه الشرب عن صهاريج مياه البناء، فأخبرنا بما تحتاجه.',
            how: [
                [
                    'يمتلئ الخزان',
                    'يُملأ من صنبور رئيسي أو محطة تعبئة أو مضخة، عادةً خلال دقائق إلى نصف ساعة.',
                ],
                [
                    'المضخة تولّد الضغط',
                    'تدفع مضخة تعمل بمحرك الشاحنة الماء إلى عارضة الرش أو الخرطوم. وتمنع حواجز داخل الخزان اندفاع الماء.',
                ],
                [
                    'يرش أو يزوّد',
                    'ترطّب العارضة شريطًا متساويًا أثناء السير، ويملأ الخرطوم الخزانات أو يغسل الأسطح.',
                ],
            ],
            types: [
                [
                    '10 م³، نحو 2,200 جالون',
                    'أسهل في الشوارع الضيقة والمواقع الصغيرة والمسافات القصيرة.',
                ],
                [
                    '15 م³، نحو 3,300 جالون',
                    'حجم متوسط للاستخدام العام في المواقع.',
                ],
                [
                    '20 م³، نحو 4,400 جالون',
                    'لطرق النقل الطويلة وأعمال التربة الكبيرة مع تعبئة أقل.',
                ],
            ],
            options: [
                ['عارضة رش خلفية', 'ماء متساوٍ لإخماد الغبار والدمك.'],
                ['خرطوم وفوهة', 'لمعالجة الخرسانة والتنظيف والأماكن الصعبة.'],
                ['مدفع مياه', 'يقذف الماء أبعد، للركام والميول. عند الطلب.'],
                ['خزان مياه شرب', 'خزان نظيف منفصل للسكن والمكاتب. عند الطلب.'],
            ],
            choose: [
                'الغرض من الماء: الغبار أو الدمك أو الشرب',
                'الكمية المطلوبة يوميًا',
                'أقرب مكان للتعبئة',
                'طول الطريق أو المساحة المطلوب رشها',
            ],
        },
    },
};

export function fleetDetails(
    slug: string,
    locale: Locale,
): FleetDetails | undefined {
    return details[slug]?.[locale];
}
