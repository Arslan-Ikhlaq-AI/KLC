import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
    headingText,
    Lines,
    Picture,
    pictureSizes,
    SectionHead,
} from '@/components/site/primitives';
import { ContactCard } from '@/components/site/quote-form';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

export const sectorImages: Record<string, string> = {
    construction: 'img/dubai-site',
    'oil-gas': 'img/refinery',
    marine: 'img/offshore',
    manufacturing: 'img/factory-crane',
    logistics: 'img/port',
    infrastructure: 'img/szr-dusk',
};

/** The home page's own pictures, where a brighter one suits it better. */
const homeImages: Record<string, string> = {
    ...sectorImages,
    construction: 'posts/crane-at-the-towers',
    infrastructure: 'img/pf-bridge',
};

/**
 * Who KLC works for: six clear photographs in two rows of uneven widths,
 * the second row the first one turned round, with the name and a sentence
 * under each on the open ground (site-sectors.css). Each leads to the
 * quote form. On phones they are one row to swipe through.
 */
export function Sectors() {
    const { t, href } = useLocale();
    const [list, state] = useArrival<HTMLUListElement>(0.15);

    return (
        <section id="sectors" className="s-mist s-pad">
            <div className="s-wrap">
                <SectionHead eyebrow={t.sectors.label} lines={t.sectors.lines}>
                    <Link href={href('/quote')} className="s-arrow-link">
                        {t.sectors.link}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </SectionHead>

                <ul
                    ref={list}
                    className={cn('s-for', state === 'wait' && 'is-wait')}
                >
                    {t.sectors.items.map((item, i) => (
                        <li key={item.id} style={{ '--i': i } as CSSProperties}>
                            <Link href={href('/quote')} data-cursor="shape">
                                <span className="s-for-photo">
                                    <Picture
                                        src={homeImages[item.id]}
                                        sizes={[960, 1920]}
                                        display="(min-width: 900px) 42vw, 80vw"
                                    />
                                </span>
                                <h3>
                                    <span>{item.name}</span>
                                </h3>
                                <p>{item.body}</p>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/**
 * Questions and answers, one open at a time. The home page shows the ones
 * asked before every hire; another page can pass its own. The rows are
 * open on the grey; one white card lies behind the open question and
 * slides to whichever is opened next.
 */
export function Faq({
    label,
    lines,
    items,
}: {
    label?: string;
    lines?: string[];
    items?: { q: string; a: string }[];
}) {
    const { t, href } = useLocale();
    const [open, setOpen] = useState<number | null>(0);
    const questions = items ?? t.faq.items;
    const list = useRef<HTMLDivElement>(null);
    const last = useRef(0);

    // The card is set where the open question comes to rest once the
    // answers have finished opening and closing, so the card and the rows
    // arrive together. With every question closed it stays where it was,
    // one row high, and fades.
    useLayoutEffect(() => {
        const el = list.current;

        if (!el) {
            return;
        }

        if (open !== null) {
            last.current = open;
        }

        const place = () => {
            let y = 0;
            let h = 0;

            el.querySelectorAll<HTMLElement>('.s-faq-item').forEach(
                (row, index) => {
                    const head = row
                        .querySelector('h3')
                        ?.getBoundingClientRect().height;

                    if (index < last.current) {
                        y += head ?? 0;
                    }

                    if (index === last.current) {
                        const answer = row
                            .querySelector('.s-faq-a p')
                            ?.getBoundingClientRect().height;

                        h = (head ?? 0) + (open === null ? 0 : (answer ?? 0));
                    }
                },
            );

            el.style.setProperty('--card-y', `${y}px`);
            el.style.setProperty('--card-h', `${h}px`);
        };

        place();

        // No slide for the first placing, only for the ones that follow.
        const ready = requestAnimationFrame(() => {
            el.dataset.ready = '';
        });

        const watch = new ResizeObserver(place);
        watch.observe(el);

        return () => {
            cancelAnimationFrame(ready);
            watch.disconnect();
        };
    }, [open, questions]);

    return (
        <section id="faq" className="s-mist s-pad">
            <div className="s-wrap grid items-start gap-x-[clamp(32px,6vw,110px)] gap-y-10 lg:grid-cols-[0.8fr_1.2fr]">
                <div
                    className="lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]"
                    data-reveal
                >
                    <p className="s-eyebrow">{label ?? t.faq.label}</p>
                    <h2 className="s-display s-h2 mt-4">
                        {headingText(lines ?? t.faq.lines)}
                    </h2>
                    <p className="s-muted mt-5 max-w-[38ch] text-[1.06rem]">
                        {t.quote.aside.body}
                    </p>
                    <Link href={href('/quote')} className="s-arrow-link mt-6">
                        {t.cta.button}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </div>

                <div ref={list} className="s-faq-list" data-reveal>
                    <span
                        className={cn('s-faq-card', open !== null && 'is-on')}
                        aria-hidden="true"
                    />

                    {questions.map((item, index) => {
                        const isOpen = open === index;

                        return (
                            <div
                                key={item.q}
                                className={cn(
                                    's-faq-item',
                                    isOpen && 'is-open',
                                )}
                            >
                                <h3>
                                    <button
                                        type="button"
                                        className="s-faq-q"
                                        aria-expanded={isOpen}
                                        aria-controls={`faq-${index}`}
                                        onClick={() =>
                                            setOpen(isOpen ? null : index)
                                        }
                                    >
                                        <span>{item.q}</span>
                                        <span
                                            className="s-faq-icon"
                                            aria-hidden="true"
                                        />
                                    </button>
                                </h3>
                                <div
                                    id={`faq-${index}`}
                                    className={cn(
                                        's-faq-a',
                                        isOpen && 'is-open',
                                    )}
                                    inert={!isOpen}
                                >
                                    <div>
                                        <p>{item.a}</p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

/**
 * The closing block of the fleet and leasing pages: how to reach KLC, and
 * a short quote form that can be sent without leaving the page. A page can
 * put its own words on it. The contact page has its own, livelier version
 * of this block (sections/contact).
 */
export function Contact({ lines, body }: { lines?: string[]; body?: string }) {
    const { t } = useLocale();

    return (
        <section id="contact" className="s-pad">
            <div className="s-wrap">
                <ContactCard
                    eyebrow={t.cta.label}
                    lines={lines ?? t.cta.lines}
                    body={body ?? t.cta.body}
                    compact
                />
            </div>
        </section>
    );
}

/**
 * The top of an inner page: a short dark picture under the menu, with the
 * heading and a line of introduction.
 */
export function PageHero({
    image,
    eyebrow,
    lines,
    intro,
    children,
}: {
    /** Path under /media without the size suffix. */
    image: string;
    eyebrow?: string;
    lines: string[];
    intro?: string;
    children?: ReactNode;
}) {
    return (
        <section className="s-page-hero s-on-dark">
            <div className="s-page-hero-bg" aria-hidden="true">
                <Picture
                    src={image}
                    sizes={pictureSizes(image)}
                    display="100vw"
                    eager
                />
            </div>
            <div className="s-wrap">
                {eyebrow && (
                    <p
                        className="s-eyebrow s-rise"
                        style={{ '--rise': 1 } as CSSProperties}
                    >
                        {eyebrow}
                    </p>
                )}
                <h1
                    className="s-display s-h1 s-rise mt-3 max-w-[20ch]"
                    style={{ '--rise': 2 } as CSSProperties}
                >
                    <Lines lines={lines} />
                </h1>
                {intro && (
                    <p
                        className="s-lead s-rise mt-4 max-w-[56ch]"
                        style={{ '--rise': 3 } as CSSProperties}
                    >
                        {intro}
                    </p>
                )}
                {children && (
                    <div
                        className="s-rise mt-6 flex flex-wrap gap-3"
                        style={{ '--rise': 4 } as CSSProperties}
                    >
                        {children}
                    </div>
                )}
            </div>
        </section>
    );
}
