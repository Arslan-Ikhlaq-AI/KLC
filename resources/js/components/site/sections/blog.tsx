import { Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Check,
    Facebook,
    Link2,
    Linkedin,
    Mail,
    MessageCircle,
    Search,
    X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { KlcMark } from '@/components/klc-logo';
import { headingText, renderAccent } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { counted, postDate } from '@/site/content/blog';
import type {
    Article,
    PostCard,
    PostTopic,
    PostType,
} from '@/site/content/blog';
import { useLocale } from '@/site/i18n';

/** What the listing is narrowed to. Nothing set means every post. */
export type PostFilters = {
    type: PostType | null;
    topic: PostTopic | null;
    q: string;
};

export type PostPage = {
    data: PostCard[];
    page: number;
    pages: number;
    total: number;
};

/**
 * The address of the listing narrowed to these filters. Filters that are
 * off are left out, so the plain page keeps its plain address.
 */
function listUrl(
    base: string,
    { type, topic, q, page }: Partial<PostFilters> & { page?: number },
): string {
    const query = new URLSearchParams();

    if (type) {
        query.set('type', type);
    }

    if (topic) {
        query.set('topic', topic);
    }

    if (q) {
        query.set('q', q);
    }

    if (page && page > 1) {
        query.set('page', String(page));
    }

    const text = query.toString();

    return text ? `${base}?${text}` : base;
}

/**
 * Lets a picture ride a little inside its frame as the page is scrolled
 * past it: --drift runs from -1, with the frame at the foot of the screen,
 * to 1 at the top. The styles turn that into a short travel.
 */
function useDrift<T extends HTMLElement>() {
    const ref = useRef<T>(null);

    useEffect(() => {
        const el = ref.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let frame = 0;

        const place = () => {
            frame = 0;

            const box = el.getBoundingClientRect();
            const view = window.innerHeight;

            if (box.bottom < -60 || box.top > view + 60) {
                return;
            }

            const middle = box.top + box.height / 2;
            const at = (view / 2 - middle) / ((view + box.height) / 2);

            el.style.setProperty('--drift', at.toFixed(4));
        };
        const queue = () => {
            if (!frame) {
                frame = requestAnimationFrame(place);
            }
        };

        place();
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
            el.style.removeProperty('--drift');
        };
    }, []);

    return ref;
}

/**
 * A post's picture, at the width that suits the screen. A post without a
 * picture gets a quiet panel with the KLC mark.
 */
function Cover({
    post,
    display,
    eager = false,
}: {
    post: PostCard;
    /** How wide the picture is shown, as an img "sizes" value. */
    display: string;
    eager?: boolean;
}) {
    if (!post.cover) {
        return (
            <span className="s-jnone" aria-hidden="true">
                <KlcMark label="" />
            </span>
        );
    }

    return (
        <img
            src={`${post.cover}-960.webp`}
            srcSet={`${post.cover}-960.webp 960w, ${post.cover}-1920.webp 1920w`}
            sizes={display}
            alt={post.coverAlt ?? ''}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            style={post.focus ? { objectPosition: post.focus } : undefined}
        />
    );
}

/** The small tag that says which of the two kinds a post is. */
function TypeTag({ type }: { type: PostType }) {
    const { t } = useLocale();

    return (
        <span className={cn('s-jtag', `is-${type}`)}>{t.blog.type[type]}</span>
    );
}

/**
 * The small line over a post's heading: its topic, which opens the other
 * posts on that topic, the day it was published and how long it takes
 * to read.
 */
function Meta({ post }: { post: PostCard }) {
    const { t, locale, href } = useLocale();
    const b = t.blog;

    return (
        <p className="s-jmeta">
            {post.topic && (
                <Link href={listUrl(href('/blog'), { topic: post.topic })}>
                    {b.topics[post.topic]}
                </Link>
            )}
            <time dateTime={post.date ?? undefined}>
                {postDate(post.date, locale)}
            </time>
            <span>{counted(b.minutes, post.minutes)}</span>
        </p>
    );
}

/**
 * The language and direction of a post's own words, where they differ
 * from the page's: a post not yet translated is in English on the Arabic
 * site, and has to read left to right there.
 */
function useWords(post: PostCard) {
    const { locale } = useLocale();

    return post.lang === locale
        ? {}
        : { lang: post.lang, dir: post.lang === 'ar' ? 'rtl' : 'ltr' };
}

/* ── The listing page ───────────────────────────────────────────────────── */

/**
 * The top of the listing page, set out as the front page of a paper. The
 * heading and a line about what is here stand on a short band of charcoal.
 * The cover story's picture is on the far side, running off the edge of
 * the page, taller than the band so that it bridges the charcoal and the
 * white under it; the story's own words are beside it on the white.
 */
export function BlogHero({ lead }: { lead: PostCard | null }) {
    const { t } = useLocale();
    const b = t.blog;

    return (
        <section className={cn('s-jh', !lead && 'is-bare')}>
            <span className="s-jh-band" aria-hidden="true" />

            <div className="s-jh-words s-on-dark">
                <h1 className="s-display s-jh-title">
                    {b.lines.map((line, index) => (
                        <span key={line} className="s-jh-line">
                            <span style={{ '--rise': index } as CSSProperties}>
                                {renderAccent(line)}
                            </span>
                        </span>
                    ))}
                </h1>
                <span className="s-jh-rule" aria-hidden="true" />
                <p
                    className="s-jh-intro s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    {b.intro}
                </p>
            </div>

            {lead && <CoverStory key={lead.id} post={lead} />}
        </section>
    );
}

/**
 * The cover story: the post the page opens on. Its picture is uncovered
 * as the page opens and rides a little in its frame with the scroll. The
 * heading is the link that opens the post; the picture and "Read the
 * article" open it too, for the mouse.
 */
function CoverStory({ post }: { post: PostCard }) {
    const { t, href } = useLocale();
    const b = t.blog;
    const frame = useDrift<HTMLDivElement>();
    const words = useWords(post);
    const to = href(`/blog/${post.slug}`);

    return (
        <article className="s-jcover" aria-label={b.cover}>
            <div ref={frame} className="s-jcover-pic">
                <Link
                    href={to}
                    tabIndex={-1}
                    aria-hidden="true"
                    data-cursor="shape"
                >
                    <Cover
                        post={post}
                        display="(min-width: 1024px) 60vw, 100vw"
                        eager
                    />
                    <span className="s-jcover-go">
                        <ArrowUpRight className="s-flip" />
                    </span>
                </Link>
            </div>

            <div className="s-jcover-words" {...words}>
                <div className="s-jcover-top">
                    <TypeTag type={post.type} />
                    <Meta post={post} />
                </div>
                <h2 className="s-display s-jcover-title">
                    <Link href={to}>{post.title}</Link>
                </h2>
                <p className="s-jcover-excerpt">{post.excerpt}</p>
                <p className="s-jcover-foot">
                    <Link
                        href={to}
                        className="s-jread"
                        tabIndex={-1}
                        aria-hidden="true"
                    >
                        {b.read[post.type]}
                        <span>
                            <ArrowRight className="s-flip" />
                        </span>
                    </Link>
                    {post.author && (
                        <span className="s-jby">
                            {b.by} <b>{post.author}</b>
                        </span>
                    )}
                </p>
            </div>
        </article>
    );
}

/**
 * All, News, Blog: three links with the number of posts in each. A yellow
 * line under them slides to whichever is chosen.
 */
function Tabs({
    filters,
    counts,
}: {
    filters: PostFilters;
    counts: Record<'all' | PostType, number>;
}) {
    const { t, href } = useLocale();
    const b = t.blog;
    const base = href('/blog');
    const tabs = [
        { id: null, label: b.tabs.all, count: counts.all },
        { id: 'news' as const, label: b.tabs.news, count: counts.news },
        { id: 'blog' as const, label: b.tabs.blog, count: counts.blog },
    ];
    // The place in the row of the tab that is chosen.
    const at = Math.max(
        0,
        tabs.findIndex((tab) => tab.id === filters.type),
    );

    return (
        <div
            className="s-jtabs"
            role="group"
            aria-label={b.show}
            style={{ '--at': at } as CSSProperties}
        >
            <span className="s-jtabs-thumb" aria-hidden="true" />
            {tabs.map((tab) => (
                <Link
                    key={tab.id ?? 'all'}
                    href={listUrl(base, { ...filters, type: tab.id })}
                    aria-current={filters.type === tab.id ? 'true' : undefined}
                    preserveScroll
                    preserveState
                >
                    {tab.label}
                    <span className="s-num">{tab.count}</span>
                </Link>
            ))}
        </div>
    );
}

/**
 * The search field. The list follows what is typed after a short pause,
 * without the page being left.
 */
function SearchBox({ filters }: { filters: PostFilters }) {
    const { t, href } = useLocale();
    const b = t.blog;
    const [term, setTerm] = useState(filters.q);
    // The words the list on screen was last asked for.
    const [asked, setAsked] = useState(filters.q);
    const timer = useRef(0);

    // Going back or forward changes the words from outside the field.
    if (filters.q !== asked) {
        setAsked(filters.q);
        setTerm(filters.q);
    }

    const ask = (words: string) => {
        window.clearTimeout(timer.current);

        if (words === filters.q) {
            return;
        }

        setAsked(words);
        router.get(
            listUrl(href('/blog'), { ...filters, q: words }),
            {},
            { preserveState: true, preserveScroll: true, replace: true },
        );
    };

    const type = (value: string) => {
        setTerm(value);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => ask(value.trim()), 360);
    };

    useEffect(() => () => window.clearTimeout(timer.current), []);

    return (
        <form
            role="search"
            className="s-jsearch"
            onSubmit={(event) => {
                event.preventDefault();
                ask(term.trim());
            }}
        >
            <Search aria-hidden="true" />
            <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                value={term}
                maxLength={80}
                placeholder={b.searchHint}
                aria-label={b.search}
                onChange={(event) => type(event.target.value)}
            />
            {term !== '' && (
                <button
                    type="button"
                    aria-label={b.clear}
                    onClick={() => {
                        setTerm('');
                        ask('');
                    }}
                >
                    <X aria-hidden="true" />
                </button>
            )}
        </form>
    );
}

/**
 * One post in the grid: the picture, then the small line, the heading and
 * a few lines of what it is about. The whole card opens the post.
 */
function Card({
    post,
    index,
    level = 'h2',
}: {
    post: PostCard;
    index: number;
    /** The heading a card's title is, under whatever heads the list. */
    level?: 'h2' | 'h3';
}) {
    const { t, href } = useLocale();
    const Title = level;
    const words = useWords(post);

    return (
        <article
            className="s-jcard"
            style={{ '--i': index } as CSSProperties}
            data-reveal
        >
            <div className="s-jcard-pic">
                <Cover
                    post={post}
                    display="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                />
                <TypeTag type={post.type} />
                <span className="s-jcard-go" aria-hidden="true">
                    <ArrowUpRight className="s-flip" />
                </span>
            </div>
            <div className="s-jcard-body" {...words}>
                <Meta post={post} />
                <Title className="s-jcard-title">
                    <Link href={href(`/blog/${post.slug}`)} data-cursor="shape">
                        {post.title}
                    </Link>
                </Title>
                <p className="s-jcard-excerpt">{post.excerpt}</p>
                <p className="s-jread">
                    {t.blog.read[post.type]}
                    <span aria-hidden="true">
                        <ArrowRight className="s-flip" />
                    </span>
                </p>
            </div>
        </article>
    );
}

/**
 * The cards, three across. One or two posts are laid on their sides
 * instead, picture beside words, so a short list still fills its row.
 */
function Grid({ posts, level }: { posts: PostCard[]; level?: 'h2' | 'h3' }) {
    return (
        <div className={cn('s-jgrid', posts.length < 3 && 'is-few')}>
            {posts.map((post, index) => (
                <Card key={post.id} post={post} index={index} level={level} />
            ))}
        </div>
    );
}

/**
 * The body of the listing page, under the cover story: the bar that
 * narrows the list, the posts in a grid, and the way to older posts.
 */
export function BlogBoard({
    covered,
    posts,
    filters,
    counts,
}: {
    /** Whether a cover story stands over the list. */
    covered: boolean;
    posts: PostPage;
    filters: PostFilters;
    counts: Record<'all' | PostType, number>;
}) {
    const { t, href } = useLocale();
    const b = t.blog;
    const base = href('/blog');
    const narrowed = Boolean(filters.type || filters.topic || filters.q);
    // With one post, and that one on the cover, there is nothing to list
    // and nothing to narrow.
    const alone = covered && !narrowed && posts.total === 0;
    const none = !alone && posts.data.length === 0;
    // The posts wait for the top of the page as it opens. After that a
    // change of list is shown without the wait.
    const [settled, setSettled] = useState(false);
    // After a change of page the list is brought back to the top of the screen.
    const land = () => document.getElementById('posts')?.scrollIntoView();

    useEffect(() => {
        const timer = window.setTimeout(() => setSettled(true), 1600);

        return () => window.clearTimeout(timer);
    }, []);

    if (alone) {
        return null;
    }

    return (
        <section
            id="posts"
            className={cn('s-jboard', settled && 'is-settled')}
            aria-label={t.meta.blog}
        >
            <div className="s-wrap">
                {(narrowed || counts.all > 0) && (
                    <div className="s-jbar">
                        <Tabs filters={filters} counts={counts} />
                        {filters.topic && (
                            <Link
                                href={listUrl(base, {
                                    ...filters,
                                    topic: null,
                                })}
                                className="s-jchip"
                                preserveScroll
                                preserveState
                            >
                                <small>{b.topic}</small>
                                {b.topics[filters.topic]}
                                <X aria-label={b.clear} />
                            </Link>
                        )}
                        <SearchBox filters={filters} />
                    </div>
                )}

                {filters.q !== '' && !none && (
                    <p className="s-jfound" aria-live="polite">
                        {counted(b.found, posts.total, { q: filters.q })}
                    </p>
                )}

                {posts.data.length > 0 && <Grid posts={posts.data} />}

                {none && (
                    <div className="s-jempty" aria-live="polite">
                        <span aria-hidden="true">
                            <Search />
                        </span>
                        <h2 className="s-display">
                            {narrowed ? b.empty.title : b.empty.none}
                        </h2>
                        {narrowed && (
                            <>
                                <p>{b.empty.body}</p>
                                <Link
                                    href={base}
                                    className="s-btn s-btn-dark"
                                    preserveScroll
                                >
                                    {b.empty.reset}
                                </Link>
                            </>
                        )}
                    </div>
                )}

                {posts.pages > 1 && (
                    <nav className="s-jpager" aria-label={b.pager.label}>
                        {posts.page > 1 ? (
                            <Link
                                href={listUrl(base, {
                                    ...filters,
                                    page: posts.page - 1,
                                })}
                                rel="prev"
                                preserveScroll
                                onSuccess={land}
                            >
                                <ArrowLeft
                                    className="s-flip"
                                    aria-hidden="true"
                                />
                                {b.pager.newer}
                            </Link>
                        ) : (
                            <span />
                        )}
                        <span className="s-num">
                            {b.pager.page
                                .replace('{n}', String(posts.page))
                                .replace('{m}', String(posts.pages))}
                        </span>
                        {posts.page < posts.pages ? (
                            <Link
                                href={listUrl(base, {
                                    ...filters,
                                    page: posts.page + 1,
                                })}
                                rel="next"
                                preserveScroll
                                onSuccess={land}
                            >
                                {b.pager.older}
                                <ArrowRight
                                    className="s-flip"
                                    aria-hidden="true"
                                />
                            </Link>
                        ) : (
                            <span />
                        )}
                    </nav>
                )}
            </div>
        </section>
    );
}

/* ── The article page ───────────────────────────────────────────────────── */

/**
 * The top of an article, on charcoal: its heading, what it is about, and
 * a small line with its kind, topic, date, reading time and author. The
 * picture comes up over the foot of it (ArticleCover).
 */
export function ArticleHero({ post }: { post: Article }) {
    const { t, locale, href } = useLocale();
    const b = t.blog;
    const words = useWords(post);

    return (
        <section className={cn('s-ah s-on-dark', !post.cover && 'is-bare')}>
            <div className="s-wrap">
                <div className="s-ah-words" {...words}>
                    <h1
                        className="s-display s-ah-title s-rise"
                        style={{ '--rise': 0 } as CSSProperties}
                    >
                        {post.title}
                    </h1>
                    <span className="s-ah-rule" aria-hidden="true" />
                    <p
                        className="s-ah-intro s-rise"
                        style={{ '--rise': 2 } as CSSProperties}
                    >
                        {post.excerpt}
                    </p>
                </div>
                <p
                    className="s-ah-meta s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    <TypeTag type={post.type} />
                    {post.topic && (
                        <Link
                            href={listUrl(href('/blog'), { topic: post.topic })}
                        >
                            {b.topics[post.topic]}
                        </Link>
                    )}
                    <time dateTime={post.date ?? undefined}>
                        {postDate(post.date, locale)}
                    </time>
                    <span>{counted(b.minutes, post.minutes)}</span>
                    {post.author && (
                        <span>
                            {b.by} <b>{post.author}</b>
                        </span>
                    )}
                </p>
            </div>
        </section>
    );
}

/**
 * The article's picture, across the full width of the page and lapping
 * the foot of the charcoal above. It rides a little in its frame as the
 * page is scrolled.
 */
export function ArticleCover({ post }: { post: Article }) {
    const frame = useDrift<HTMLElement>();

    if (!post.cover) {
        return null;
    }

    return (
        <div className="s-acover">
            <div className="s-wrap">
                <figure ref={frame}>
                    <Cover
                        post={post}
                        display="(min-width: 1320px) 1208px, 100vw"
                        eager
                    />
                </figure>
            </div>
        </div>
    );
}

/** Ways to pass an article on: a copy of its link, and four places to send it. */
function Share({ title, url }: { title: string; url: string }) {
    const { t } = useLocale();
    const b = t.blog;
    const [copied, setCopied] = useState(false);
    const timer = useRef(0);
    const text = encodeURIComponent(title);
    const link = encodeURIComponent(url);
    const places = [
        {
            id: 'whatsapp',
            name: t.common.whatsapp,
            Icon: MessageCircle,
            href: `https://wa.me/?text=${text}%20${link}`,
        },
        {
            id: 'linkedin',
            name: 'LinkedIn',
            Icon: Linkedin,
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${link}`,
        },
        {
            id: 'facebook',
            name: 'Facebook',
            Icon: Facebook,
            href: `https://www.facebook.com/sharer/sharer.php?u=${link}`,
        },
        {
            id: 'email',
            name: t.common.email,
            Icon: Mail,
            href: `mailto:?subject=${text}&body=${link}`,
        },
    ];

    const copy = () => {
        void navigator.clipboard
            ?.writeText(url)
            .then(() => {
                setCopied(true);
                window.clearTimeout(timer.current);
                timer.current = window.setTimeout(() => setCopied(false), 2200);
            })
            .catch(() => undefined);
    };

    useEffect(() => () => window.clearTimeout(timer.current), []);

    return (
        <div className="s-ashare">
            <span>{b.share}</span>
            <ul>
                <li>
                    <button
                        type="button"
                        className={cn(copied && 'is-done')}
                        aria-label={b.copy}
                        title={copied ? b.copied : b.copy}
                        onClick={copy}
                    >
                        {copied ? (
                            <Check aria-hidden="true" />
                        ) : (
                            <Link2 aria-hidden="true" />
                        )}
                    </button>
                </li>
                {places.map(({ id, name, Icon, href }) => (
                    <li key={id}>
                        <a
                            href={href}
                            target={id === 'email' ? undefined : '_blank'}
                            rel="noreferrer"
                            aria-label={name}
                            title={name}
                        >
                            <Icon aria-hidden="true" />
                        </a>
                    </li>
                ))}
            </ul>
            <span className="s-ashare-said" role="status">
                {copied ? b.copied : ''}
            </span>
        </div>
    );
}

/**
 * The article itself. Beside it on wide screens a rail stays in view: the
 * way back, the article's sections with the one being read picked out and
 * a line that fills as the reading goes on, and the ways to share it. A
 * thin bar under the menu shows the same progress on every screen.
 */
export function ArticleBody({ post, url }: { post: Article; url: string }) {
    const { t, locale, href } = useLocale();
    const b = t.blog;
    const root = useRef<HTMLElement>(null);
    const body = useRef<HTMLDivElement>(null);
    // The section being read: -1 before the first heading is reached.
    const [at, setAt] = useState(-1);
    const words = useWords(post);
    const sections = post.sections;

    useEffect(() => {
        const host = root.current;
        const text = body.current;

        if (!host || !text) {
            return;
        }

        const heads = sections.map((section) =>
            document.getElementById(section.id),
        );
        let frame = 0;

        const read = () => {
            frame = 0;

            // The line the eye is on, a third of the way down the screen.
            const line = window.innerHeight * 0.34;
            const box = text.getBoundingClientRect();
            const done = (line - box.top) / Math.max(1, box.height);
            let now = -1;

            heads.forEach((head, index) => {
                if (head && head.getBoundingClientRect().top <= line) {
                    now = index;
                }
            });

            host.style.setProperty(
                '--read',
                Math.min(1, Math.max(0, done)).toFixed(4),
            );
            setAt(now);
        };
        const queue = () => {
            if (!frame) {
                frame = requestAnimationFrame(read);
            }
        };

        read();
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
        };
    }, [sections]);

    return (
        <section ref={root} className="s-abody">
            <div className="s-aprog" aria-hidden="true">
                <span />
            </div>

            <div className="s-wrap">
                <div className="s-agrid">
                    <aside className="s-arail">
                        <Link href={href('/blog')} className="s-aback">
                            <span aria-hidden="true">
                                <ArrowLeft className="s-flip" />
                            </span>
                            {b.back}
                        </Link>

                        {sections.length > 1 && (
                            <nav
                                className="s-atoc"
                                aria-label={b.contents}
                                {...words}
                            >
                                <h2>{b.contents}</h2>
                                <ol>
                                    {sections.map((section, index) => (
                                        <li
                                            key={section.id}
                                            className={cn(
                                                index === at && 'is-on',
                                                index < at && 'is-done',
                                            )}
                                        >
                                            <a
                                                href={`#${section.id}`}
                                                aria-current={
                                                    index === at
                                                        ? 'true'
                                                        : undefined
                                                }
                                            >
                                                <span className="s-num">
                                                    {String(index + 1).padStart(
                                                        2,
                                                        '0',
                                                    )}
                                                </span>
                                                {section.title}
                                            </a>
                                        </li>
                                    ))}
                                </ol>
                            </nav>
                        )}

                        <Share title={post.title} url={url} />
                    </aside>

                    <div className="s-amain">
                        {post.lang !== locale && (
                            <p className="s-anote">{b.englishOnly}</p>
                        )}

                        {post.points.length > 0 && (
                            <div className="s-ashort" {...words}>
                                <h2 className="s-eyebrow">{b.inShort}</h2>
                                <ul>
                                    {post.points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <div
                            ref={body}
                            className="s-art"
                            {...words}
                            dangerouslySetInnerHTML={{ __html: post.html }}
                        />

                        <footer className="s-aend">
                            <p>
                                <TypeTag type={post.type} />
                                <span>
                                    {b.published}{' '}
                                    <time dateTime={post.date ?? undefined}>
                                        {postDate(post.date, locale)}
                                    </time>
                                </span>
                                {post.author && (
                                    <span>
                                        {b.by} <b>{post.author}</b>
                                    </span>
                                )}
                            </p>
                            <Share title={post.title} url={url} />
                        </footer>

                        <Link href={href('/quote')} className="s-aask">
                            <span className="s-aask-text">
                                <small>{b.ask.small}</small>
                                <strong>{b.ask.strong}</strong>
                            </span>
                            <span className="s-aask-go" aria-hidden="true">
                                <ArrowUpRight className="s-flip" />
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

/** Up to three other posts to read next, and the way back to all of them. */
export function ArticleMore({ posts }: { posts: PostCard[] }) {
    const { t, href } = useLocale();
    const b = t.blog;

    if (posts.length === 0) {
        return null;
    }

    return (
        <section className="s-mist s-amore" aria-labelledby="more-title">
            <div className="s-wrap">
                <header className="s-amore-head" data-reveal>
                    <p className="s-eyebrow">{b.more.label}</p>
                    <h2 id="more-title" className="s-display s-h3">
                        {headingText(b.more.lines)}
                    </h2>
                    <p className="s-muted">{b.more.intro}</p>
                </header>

                <Grid posts={posts} level="h3" />

                <p className="s-amore-all" data-reveal>
                    <Link href={href('/blog')} className="s-arrow-link">
                        {b.more.all}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </p>
            </div>
        </section>
    );
}
