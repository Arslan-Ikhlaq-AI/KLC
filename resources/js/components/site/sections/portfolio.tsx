import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useScrollFrame } from '@/components/site/chrome';
import {
    headingText,
    Picture,
    renderAccent,
    SectionHead,
} from '@/components/site/primitives';
import { sectorImages } from '@/components/site/sections/bottom';
import { cn } from '@/lib/utils';
import { CLIENTS, SITE_MACHINES } from '@/site/content/portfolio';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

/**
 * The top of the portfolio page. A KLC crane at work, seen from above, is
 * cut on the slant out of the charcoal and opens along that cut as the
 * page loads; a yellow line runs up beside it. The words stand clear of
 * it: the heading on two lines and one sentence under a slanted tick.
 *
 * Kept short and open: no breadcrumb, no button and no boxes.
 */
export function PortfolioHero() {
    const { t } = useLocale();
    const p = t.portfolio;

    return (
        <section className="s-pf-top s-on-dark">
            <div className="s-pf-shot" aria-hidden="true">
                <Picture
                    src="img/pf-top"
                    sizes={[960, 1920]}
                    display="(min-width: 900px) 60vw, 100vw"
                    eager
                />
            </div>
            <span className="s-pf-cut" aria-hidden="true" />
            <div className="s-wrap s-pf-words">
                <h1 className="s-display s-pf-title">
                    {p.hero.lines.map((line, index) => (
                        <span key={line} className="s-pf-line">
                            <span style={{ '--rise': index } as CSSProperties}>
                                {renderAccent(line)}
                            </span>
                        </span>
                    ))}
                </h1>
                <p
                    className="s-pf-intro s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    {p.hero.intro}
                </p>
            </div>
        </section>
    );
}

/**
 * The companies that rent from KLC: their names, set large on hairlines,
 * with one picture that stays beside them. The name nearest the middle of
 * the screen is the one shown, so scrolling down the list turns the
 * pictures over; pointing at a name (or reaching it with the keyboard)
 * shows that one instead. On phones each name opens its own picture when
 * it is tapped.
 */
export function PortfolioClients() {
    const { t } = useLocale();
    const c = t.portfolio.clients;
    const [scrolled, setScrolled] = useState(0);
    const [pointed, setPointed] = useState<number | null>(null);
    const [tapped, setTapped] = useState<number | null>(0);
    const [list, state] = useArrival<HTMLUListElement>(0.12);
    const active = pointed ?? scrolled;

    useScrollFrame(() => {
        const rows = list.current?.children;

        if (!rows) {
            return;
        }

        const middle = window.innerHeight * 0.52;
        let best = 0;
        let least = Infinity;

        for (let i = 0; i < rows.length; i++) {
            const box = rows[i].getBoundingClientRect();
            const off = Math.abs(box.top + box.height / 2 - middle);

            if (off < least) {
                least = off;
                best = i;
            }
        }

        setScrolled(best);
    }, 'portfolio-clients');

    return (
        <section id="clients" className="s-pc s-pad">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={c.label}
                    lines={c.lines}
                    intro={c.intro}
                />

                <div className="s-pc-body">
                    <ul
                        ref={list}
                        className={cn(
                            's-pc-list',
                            state === 'wait' && 'is-wait',
                        )}
                        onPointerLeave={() => setPointed(null)}
                    >
                        {CLIENTS.map((client, i) => (
                            <li
                                key={client.id}
                                className={cn(
                                    's-pc-row',
                                    i === active && 'is-on',
                                    i === tapped && 'is-open',
                                )}
                                style={{ '--i': i } as CSSProperties}
                            >
                                <button
                                    type="button"
                                    aria-expanded={i === tapped}
                                    onPointerEnter={(event) => {
                                        if (event.pointerType === 'mouse') {
                                            setPointed(i);
                                        }
                                    }}
                                    onFocus={() => setPointed(i)}
                                    onBlur={() => setPointed(null)}
                                    onClick={() =>
                                        setTapped(i === tapped ? null : i)
                                    }
                                >
                                    <bdi className="s-pc-name">
                                        {client.name}
                                    </bdi>
                                    <span className="s-pc-trade">
                                        {c.trades[client.id]}
                                    </span>
                                </button>
                                <div className="s-pc-inline">
                                    <div>
                                        <Picture
                                            src={`img/cl-${client.id}`}
                                            sizes={[750, 1500]}
                                            display="100vw"
                                        />
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="s-pc-side" aria-hidden="true">
                        <div className="s-pc-frame">
                            {CLIENTS.map((client, i) => (
                                <div
                                    key={client.id}
                                    className={cn(
                                        's-pc-shot',
                                        i === active && 'is-on',
                                        i < active && 'is-past',
                                    )}
                                >
                                    <Picture
                                        src={`img/cl-${client.id}`}
                                        sizes={[750, 1500]}
                                        display="44vw"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <p className="s-pc-note">{c.note}</p>
            </div>
        </section>
    );
}

/**
 * The industries, as tall photographs side by side on the charcoal. One
 * stands open with its words; pointing at another, tapping it or reaching
 * it with the keyboard opens that one and the rest draw in. On phones they
 * lie one under another and open the same way.
 */
export function PortfolioIndustries() {
    const { t, href } = useLocale();
    const p = t.portfolio.industries;
    const [open, setOpen] = useState(0);
    const [ref, state] = useArrival<HTMLUListElement>(0.2);

    return (
        <section id="industries" className="s-pi s-on-dark s-pad">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={p.label}
                    lines={p.lines}
                    intro={p.intro}
                />
                <ul
                    ref={ref}
                    className={cn('s-pi-row', state === 'wait' && 'is-wait')}
                >
                    {t.sectors.items.map((item, i) => (
                        <li
                            key={item.id}
                            className={cn('s-pi-item', i === open && 'is-open')}
                            style={{ '--i': i } as CSSProperties}
                            onPointerEnter={(event) => {
                                if (event.pointerType === 'mouse') {
                                    setOpen(i);
                                }
                            }}
                        >
                            <Picture
                                src={sectorImages[item.id]}
                                sizes={[960, 1920]}
                                display="(min-width: 900px) 50vw, 100vw"
                            />
                            <h3>
                                <button
                                    type="button"
                                    aria-expanded={i === open}
                                    onFocus={() => setOpen(i)}
                                    onClick={() => setOpen(i)}
                                >
                                    <span>{item.name}</span>
                                </button>
                            </h3>
                            <div className="s-pi-words" inert={i !== open}>
                                <p>{item.body}</p>
                                <Link
                                    href={href('/quote')}
                                    className="s-arrow-link"
                                >
                                    {p.action}
                                    <ArrowRight
                                        className="s-flip"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/**
 * The machines that go to those sites: the four parts of the fleet, each
 * with its own machines standing on the page, unboxed. They roll in a
 * little as they come on screen.
 */
export function PortfolioMachines() {
    const { t, href } = useLocale();
    const p = t.portfolio.machines;
    const [ref, state] = useArrival<HTMLUListElement>(0.2);

    return (
        <section className="s-pm s-pad">
            <div className="s-wrap">
                <header className="s-pm-head" data-reveal>
                    <h2 className="s-display s-h3">{headingText(p.lines)}</h2>
                    <Link href={href('/fleet')} className="s-arrow-link">
                        {p.link}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </header>
                <ul
                    ref={ref}
                    className={cn('s-pm-row', state === 'wait' && 'is-wait')}
                >
                    {SITE_MACHINES.map((machine, i) => (
                        <li
                            key={machine.id}
                            style={{ '--i': i } as CSSProperties}
                        >
                            <Link href={href(`/fleet#${machine.id}`)}>
                                <img
                                    src={`/media/hero-reel/${machine.image}-${machine.image === 'tip' ? 1000 : 1200}.webp`}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                />
                                <b>{p.items[machine.id].name}</b>
                                <span>{p.items[machine.id].body}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
