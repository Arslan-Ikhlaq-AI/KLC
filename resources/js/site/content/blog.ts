/**
 * The news and blog pages: the words around the posts, in both languages.
 *
 * The posts themselves are in the database (the posts table), so that they
 * can be written and changed from the admin side. What is here is only
 * what the pages say about them: the headings, the labels, the names of
 * the two types and of the topics.
 */

export type PostType = 'news' | 'blog';

/** The topics a post can be filed under, as listed in config/klc.php. */
export type PostTopic =
    | 'lift-planning'
    | 'transport'
    | 'site-setup'
    | 'safety'
    | 'fleet'
    | 'company';

/** What the listing page and the cards are sent for each post. */
export type PostCard = {
    id: number;
    slug: string;
    type: PostType;
    topic: PostTopic | null;
    title: string;
    excerpt: string;
    /** Picture path without its size, e.g. /media/posts/crane-on-the-road. */
    cover: string | null;
    coverAlt: string | null;
    /**
     * The point of the picture that every frame keeps in view, as the
     * styles write it ("80% 50%"). Empty means the middle.
     */
    focus: string | null;
    author: string | null;
    /** When it was published, as an ISO date. */
    date: string | null;
    /** Minutes it takes to read. */
    minutes: number;
    /** The language its words are in. */
    lang: 'en' | 'ar';
};

/** A whole article, as its own page is sent it. */
export type Article = PostCard & {
    /** What the article says, in a few lines. */
    points: string[];
    /** The article, already turned into safe HTML on the server. */
    html: string;
    sections: { id: string; title: string }[];
    updated: string | null;
};

export const blogEn = {
    // The listing page.
    lines: ['News & insight', '*from the field.*'],
    intro: 'Company news from KLC, and plain guides to planning a lift: choosing the machine, moving it by road and getting a site ready.',
    cover: 'Cover story',
    show: 'Show',
    tabs: { all: 'All', news: 'News', blog: 'Blog' },
    type: { news: 'News', blog: 'Blog' },
    topics: {
        'lift-planning': 'Lift planning',
        transport: 'Transport',
        'site-setup': 'Site set-up',
        safety: 'Safety',
        fleet: 'Fleet',
        company: 'Company',
    },
    topic: 'Topic',
    search: 'Search the posts',
    searchHint: 'Search the posts',
    clear: 'Clear',
    inShort: 'In short',
    read: { news: 'Read the news', blog: 'Read the article' },
    minutes: { one: '{n} min read', other: '{n} min read' },
    by: 'By',
    found: { one: '{n} post for “{q}”', other: '{n} posts for “{q}”' },
    empty: {
        title: 'Nothing matches that.',
        body: 'Try another word, or go back to every post.',
        none: 'The first posts are on their way.',
        reset: 'Show every post',
    },
    pager: {
        label: 'Pages',
        newer: 'Newer',
        older: 'Older',
        page: 'Page {n} of {m}',
    },
    // The article page.
    back: 'All news & blog',
    contents: 'In this article',
    share: 'Share',
    copy: 'Copy the link',
    copied: 'Link copied',
    published: 'Published',
    englishOnly: 'This post has not been translated yet.',
    ask: {
        small: 'Have a lift like this coming up?',
        strong: 'Get a quote',
    },
    more: {
        label: 'Keep reading',
        lines: ['More from', '*the desk.*'],
        intro: 'Other news and guides from the people who plan the lifts and send the machines.',
        all: 'See every post',
    },
};

export type BlogCopy = typeof blogEn;

export const blogAr: BlogCopy = {
    lines: ['أخبار ومقالات', '*من الميدان.*'],
    intro: 'أخبار KLC، وإرشادات واضحة لتخطيط عملية الرفع: اختيار الآلة ونقلها على الطريق وتجهيز الموقع.',
    cover: 'موضوع الغلاف',
    show: 'عرض',
    tabs: { all: 'الكل', news: 'الأخبار', blog: 'المدوّنة' },
    type: { news: 'خبر', blog: 'مقال' },
    topics: {
        'lift-planning': 'تخطيط الرفع',
        transport: 'النقل',
        'site-setup': 'تجهيز الموقع',
        safety: 'السلامة',
        fleet: 'الأسطول',
        company: 'الشركة',
    },
    topic: 'الموضوع',
    search: 'ابحث في المقالات',
    searchHint: 'ابحث في المقالات',
    clear: 'مسح',
    inShort: 'باختصار',
    read: { news: 'اقرأ الخبر', blog: 'اقرأ المقال' },
    minutes: { one: 'دقيقة قراءة', other: '{n} دقائق قراءة' },
    by: 'بقلم',
    found: { one: '{n} نتيجة عن «{q}»', other: '{n} نتائج عن «{q}»' },
    empty: {
        title: 'لا شيء يطابق ذلك.',
        body: 'جرّب كلمة أخرى، أو عُد إلى كل المقالات.',
        none: 'أولى المقالات في الطريق.',
        reset: 'اعرض كل المقالات',
    },
    pager: {
        label: 'الصفحات',
        newer: 'الأحدث',
        older: 'الأقدم',
        page: 'الصفحة {n} من {m}',
    },
    back: 'كل الأخبار والمقالات',
    contents: 'في هذا المقال',
    share: 'مشاركة',
    copy: 'انسخ الرابط',
    copied: 'تم نسخ الرابط',
    published: 'نُشر في',
    englishOnly: 'هذا المقال لم يُترجم بعد.',
    ask: {
        small: 'لديك عملية رفع مشابهة قادمة؟',
        strong: 'اطلب عرض سعر',
    },
    more: {
        label: 'تابع القراءة',
        lines: ['المزيد من', '*قسم التأجير.*'],
        intro: 'أخبار وإرشادات أخرى ممن يخطّطون عمليات الرفع ويرسلون المعدات.',
        all: 'اعرض كل المقالات',
    },
};

/** "{n} posts" with the number put in, in the singular for one. */
export function counted(
    words: { one: string; other: string },
    n: number,
    extra: Record<string, string> = {},
): string {
    let text = (n === 1 ? words.one : words.other).replace('{n}', String(n));

    for (const [key, value] of Object.entries(extra)) {
        text = text.replace(`{${key}}`, value);
    }

    return text;
}

/**
 * A post's date as it is shown: 22 Dec 2026. It is always given in Dubai
 * time, so the server and the browser write the same day.
 */
export function postDate(iso: string | null, locale: 'en' | 'ar'): string {
    if (!iso) {
        return '';
    }

    return new Intl.DateTimeFormat(
        locale === 'ar' ? 'ar-AE-u-nu-latn' : 'en-GB',
        {
            day: 'numeric',
            month: locale === 'ar' ? 'long' : 'short',
            year: 'numeric',
            timeZone: 'Asia/Dubai',
        },
    ).format(new Date(iso));
}
