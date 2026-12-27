import { Link, router, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronDown,
    Globe,
    Mail,
    MessageCircle,
    Phone,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { ButtonLink, Logo } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { fleet, fleetGroups } from '@/site/content/fleet';
import type { FleetGroup } from '@/site/content/fleet';
import { HOME_HERO } from '@/site/hero-mode';
import { useLocale } from '@/site/i18n';

/** Home page sections the menu links to, and watches while scrolling. */
const SECTIONS = ['fleet'];

/** Menu items that are pages of their own, not sections of the home page. */
const PAGES: Record<string, string> = {
    home: '/',
    portfolio: '/portfolio',
    leasing: '/leasing',
    blog: '/blog',
    contact: '/contact',
};

const GROUPS = Object.keys(fleetGroups) as FleetGroup[];

/** The machine that stands over each group in the fleet panel. */
const GROUP_PICTURES: Record<FleetGroup, string> = {
    lifting: 'crane-600.webp',
    earthmoving: 'excavator-400.webp',
    handling: 'forklift-300.webp',
    transport: 'tipper-400.webp',
};

/**
 * The menu. Every page opens on a dark picture, so at the top of the page
 * the bar is clear with white text; once the page is scrolled it turns to
 * paper. The fleet link opens a panel with a picture and
 * the machines' names for each kind of work. On small
 * screens the links open as a full-screen sheet.
 */
export function Header() {
    const { t, href, switchHref, locale, path } = useLocale();
    const { company } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    // After a category is chosen the panel stays shut until the pointer
    // has left it, so it does not hang over the page that opens.
    const [megaShut, setMegaShut] = useState(false);
    // The home page section now in the middle of the screen.
    const [inView, setInView] = useState<string>();
    const onHome = path === '/';
    const clear = !scrolled || menuOpen;
    // The home page can open on a light stage: there the clear bar keeps
    // its dark text. The open menu sheet is dark, as on every page.
    const bare = clear && !menuOpen && onHome && HOME_HERO === 'crane';
    // Over the home page's dusk film the clear bar has a strip of the
    // film's own sky behind it (site-hero-reel.css).
    const overReel = clear && !menuOpen && onHome && HOME_HERO === 'reel';
    const current = onHome
        ? (inView ?? 'home')
        : path.startsWith('/fleet')
          ? 'fleet'
          : path.startsWith('/portfolio')
            ? 'portfolio'
            : path.startsWith('/leasing')
              ? 'leasing'
              : path.startsWith('/contact')
                ? 'contact'
                : path.startsWith('/blog')
                  ? 'blog'
                  : undefined;
    const tel = `tel:${company.phone.replace(/\s+/g, '')}`;

    // Shut the fleet panel and drop the focus that would hold it open.
    const shutMega = () => {
        setMegaShut(true);

        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }
    };

    const links = [
        { id: 'home', label: t.nav.home },
        { id: 'fleet', label: t.nav.fleet },
        { id: 'portfolio', label: t.nav.portfolio },
        { id: 'leasing', label: t.nav.leasing },
        { id: 'blog', label: t.nav.blog },
        { id: 'contact', label: t.nav.contact },
    ];

    // On the home page, links are plain anchors so the browser scrolls to
    // the section; elsewhere they lead back to the home page, except the
    // fleet, which has a page of its own. Leasing and contact are always
    // pages of their own.
    const isAnchor = (id: string) => onHome && !(id in PAGES);
    const target = (id: string) =>
        id in PAGES
            ? href(PAGES[id])
            : onHome
              ? `#${id}`
              : id === 'fleet'
                ? href('/fleet')
                : href(`/#${id}`);

    useEffect(() => {
        // A page can mark a tall opening that the bar stays clear over (the
        // home page's dark film is one, held on screen while it is scrolled
        // through): there the bar turns to paper only when all of it has
        // been scrolled past and the next section reaches the bar.
        const onScroll = () => {
            const opening = document.querySelector('[data-clear-header]');

            setScrolled(
                opening
                    ? opening.getBoundingClientRect().bottom < 100
                    : window.scrollY > 24,
            );
        };

        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        const close = () => setMenuOpen(false);
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close();
                setMegaShut(true);
            }
        };

        window.addEventListener('keydown', onKey);
        const offNavigate = router.on('navigate', close);

        return () => {
            window.removeEventListener('keydown', onKey);
            offNavigate();
        };
    }, []);

    // The page behind the open sheet must not scroll.
    useEffect(() => {
        if (!menuOpen) {
            return;
        }

        const html = document.documentElement;
        const before = html.style.overflow;

        html.style.overflow = 'hidden';

        return () => {
            html.style.overflow = before;
        };
    }, [menuOpen]);

    // Mark the menu item whose section crosses the middle of the screen.
    useEffect(() => {
        if (!onHome) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const id = entry.target.id;

                    setInView((value) =>
                        entry.isIntersecting
                            ? id
                            : value === id
                              ? undefined
                              : value,
                    );
                }
            },
            { rootMargin: '-45% 0px -50% 0px' },
        );

        for (const id of SECTIONS) {
            const el = document.getElementById(id);

            if (el) {
                observer.observe(el);
            }
        }

        return () => observer.disconnect();
    }, [onHome]);

    const navLink = (link: (typeof links)[number], withChevron = false) => {
        const props = {
            href: target(link.id),
            className: 's-nav-link',
            'aria-current': current === link.id ? ('true' as const) : undefined,
        };
        const content = (
            <>
                {link.label}
                {withChevron && (
                    <ChevronDown
                        className="size-3.5 opacity-70"
                        aria-hidden="true"
                    />
                )}
            </>
        );

        return isAnchor(link.id) ? (
            <a {...props}>{content}</a>
        ) : (
            <Link {...props}>{content}</Link>
        );
    };

    return (
        <>
            <header
                className={cn(
                    's-header',
                    clear && (bare ? 'is-clear is-bare' : 'is-clear s-on-dark'),
                    overReel && 'is-over-reel',
                )}
            >
                <div className="s-wrap relative">
                    <Link
                        href={href('/')}
                        aria-label={`KLC – ${t.nav.home}`}
                        className="shrink-0"
                    >
                        <Logo label="" />
                    </Link>

                    <nav
                        className="hidden items-stretch gap-6 self-stretch lg:flex xl:gap-9"
                        aria-label={t.nav.menu}
                    >
                        <div className="flex items-center">
                            {navLink(links[0])}
                        </div>
                        <div
                            className={cn('s-has-mega', megaShut && 'is-shut')}
                            onMouseLeave={() => setMegaShut(false)}
                        >
                            {navLink(links[1], true)}
                            <div className="s-mega">
                                {GROUPS.map((group) => (
                                    <div key={group}>
                                        <img
                                            src={`/media/machines/${GROUP_PICTURES[group]}`}
                                            alt=""
                                            loading="lazy"
                                        />
                                        <h4>{fleetGroups[group][locale]}</h4>
                                        {fleet
                                            .filter(
                                                (item) => item.group === group,
                                            )
                                            .map((item) => (
                                                <Link
                                                    key={item.slug}
                                                    href={href(
                                                        `/fleet/${item.slug}`,
                                                    )}
                                                    aria-current={
                                                        path ===
                                                        `/fleet/${item.slug}`
                                                            ? 'page'
                                                            : undefined
                                                    }
                                                    onClick={shutMega}
                                                >
                                                    {item.name[locale]}
                                                    <ArrowRight
                                                        className="s-flip"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            ))}
                                    </div>
                                ))}
                                <Link
                                    href={href('/fleet')}
                                    className="s-mega-all"
                                    onClick={shutMega}
                                >
                                    {t.fleet.all}
                                    <ArrowRight
                                        className="s-flip"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                        {links.slice(2).map((link) => (
                            <div key={link.id} className="flex items-center">
                                {navLink(link)}
                            </div>
                        ))}
                    </nav>

                    <div className="ms-auto flex items-center gap-4 lg:ms-0 xl:gap-6">
                        <a
                            href={tel}
                            className="s-num hidden items-center gap-2 text-[1rem] whitespace-nowrap xl:flex"
                        >
                            <Phone
                                className={cn(
                                    'size-4',
                                    clear && !bare
                                        ? 'text-brand'
                                        : 'text-brand-deep',
                                )}
                                aria-hidden="true"
                            />
                            <bdi>{company.phone}</bdi>
                        </a>

                        <Link
                            href={switchHref}
                            className="flex items-center gap-1.5 py-2 text-[0.95rem] font-medium whitespace-nowrap underline-offset-4 hover:underline"
                            lang={locale === 'ar' ? 'en' : 'ar'}
                            style={{
                                fontFamily:
                                    locale === 'ar'
                                        ? "'Poppins', sans-serif"
                                        : 'var(--font-arabic)',
                            }}
                        >
                            <Globe
                                className="size-4 opacity-70"
                                aria-hidden="true"
                            />
                            {t.nav.switchTo}
                        </Link>

                        <ButtonLink
                            href={href('/quote')}
                            size="bar"
                            className="hidden sm:inline-flex"
                        >
                            {t.nav.quote}
                        </ButtonLink>

                        <button
                            type="button"
                            className="-me-2 grid size-11 place-items-center lg:hidden"
                            aria-expanded={menuOpen}
                            aria-controls="site-menu"
                            aria-label={menuOpen ? t.nav.close : t.nav.menu}
                            onClick={() => setMenuOpen((value) => !value)}
                        >
                            {/* Two bars that cross when the sheet is open. */}
                            <span
                                className="relative block h-3 w-7"
                                aria-hidden="true"
                            >
                                <span
                                    className={cn(
                                        'absolute inset-x-0 top-0 h-0.5 rounded bg-current transition-transform duration-300',
                                        menuOpen &&
                                            'translate-y-[5px] rotate-45',
                                    )}
                                />
                                <span
                                    className={cn(
                                        'absolute inset-x-0 bottom-0 h-0.5 rounded bg-current transition-transform duration-300',
                                        menuOpen &&
                                            '-translate-y-[5px] -rotate-45',
                                    )}
                                />
                            </span>
                        </button>
                    </div>
                </div>
            </header>

            {/* The sheet (phones and tablets) */}
            {menuOpen && (
                <div id="site-menu" className="s-drawer s-on-dark lg:hidden">
                    <nav aria-label={t.nav.menu}>
                        {links.map((link, index) => {
                            const content = (
                                <>
                                    <span>
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {link.label}
                                </>
                            );
                            const style = { '--i': index } as CSSProperties;

                            return isAnchor(link.id) ? (
                                <a
                                    key={link.id}
                                    href={target(link.id)}
                                    onClick={() => setMenuOpen(false)}
                                    style={style}
                                >
                                    {content}
                                </a>
                            ) : (
                                <Link
                                    key={link.id}
                                    href={target(link.id)}
                                    style={style}
                                >
                                    {content}
                                </Link>
                            );
                        })}
                    </nav>

                    <div
                        className="s-rise mt-auto pt-8"
                        style={{ '--rise': 2.5 } as CSSProperties}
                    >
                        <div className="flex flex-wrap gap-3">
                            <ButtonLink
                                href={href('/quote')}
                                size="lg"
                                className="flex-1"
                            >
                                {t.nav.quote}
                            </ButtonLink>
                            <a
                                href={tel}
                                className="s-btn s-btn-lg s-btn-glass flex-1"
                            >
                                <Phone aria-hidden="true" />
                                <bdi>{company.phone}</bdi>
                            </a>
                        </div>
                        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-white/80">
                            {company.whatsapp && (
                                <a
                                    href={`https://wa.me/${company.whatsapp}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="flex items-center gap-2 hover:text-brand"
                                >
                                    <MessageCircle
                                        className="size-4 text-brand"
                                        aria-hidden="true"
                                    />
                                    {t.common.whatsapp}
                                </a>
                            )}
                            <a
                                href={`mailto:${company.email}`}
                                className="flex items-center gap-2 hover:text-brand"
                            >
                                <Mail
                                    className="size-4 text-brand"
                                    aria-hidden="true"
                                />
                                {company.email}
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
