import { Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    BadgeCheck,
    ClipboardCheck,
    ClipboardList,
    FileSignature,
    FileText,
    Fuel,
    HardHat,
    IdCard,
    Layers,
    PhoneCall,
    Plus,
    ReceiptText,
    Repeat,
    ShieldCheck,
    Timer,
    TrendingDown,
    Truck,
    Users,
    Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useScrollFrame } from '@/components/site/chrome';
import {
    ButtonLink,
    Lines,
    plain,
    SectionHead,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import {
    COVER,
    DEFAULT_STOP,
    HIRE_STEPS,
    PLANNER_ROWS,
    STOPS,
    TERM_IDS,
    TERM_RATE,
    termSaving,
    termSpan,
} from '@/site/content/leasing';
import type { CoverId, HireMode, TermId } from '@/site/content/leasing';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

/**
 * The picture at the top of the page: a crane lettered KLC on the road. It
 * is cut three ways, the crane on the right for English, on the left for
 * Arabic, and close up for smaller screens. See storage/app/leasing-hero.
 */
const CRANE = '/media/img/lease-crane';

/** How long the heading rests on each word, in milliseconds. */
const DWELL = 2800;

const pad = (value: number) => String(value).padStart(2, '0');

const noMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Puts a term's saving into a line that has a place kept for it. */
const fill = (text: string, term: TermId) =>
    text.replace('{n}', String(termSaving(term)));

/**
 * The top of the leasing page. A KLC crane on the road, on its way to a
 * site, is the one yellow thing in a grey picture that clears out of the
 * charcoal beside the words. The heading is set light, and its last word,
 * set heavy, rolls through the four ways to hire: by the day, the week,
 * the month, the year. Along the foot the four terms stand on a fine rail,
 * each lit in step with its word while a yellow line runs along it;
 * pointing at one holds the heading on it, and choosing one takes the
 * visitor to the planner set to it.
 *
 * Kept short and open: no breadcrumb, no button and no boxes.
 */
export function LeaseHero({ onTerm }: { onTerm: (term: TermId) => void }) {
    const { t, locale } = useLocale();
    const l = t.leasing;
    const words = l.hero.words;
    // The word the heading is on, and the one it has just left.
    const [roll, setRoll] = useState({ at: 0, was: -1 });
    const [held, setHeld] = useState(false);
    const wide = `${CRANE}${locale === 'ar' ? '-rtl' : ''}`;
    const near = `${CRANE}-near`;

    const go = (index: number) =>
        setRoll((value) =>
            value.at === index ? value : { at: index, was: value.at },
        );

    useEffect(() => {
        if (held || noMotion()) {
            return;
        }

        const timer = window.setTimeout(
            () =>
                setRoll(({ at }) => ({
                    at: (at + 1) % words.length,
                    was: at,
                })),
            DWELL,
        );

        return () => window.clearTimeout(timer);
    }, [roll.at, held, words.length]);

    return (
        <section className="s-lh s-on-dark">
            <div className="s-wrap s-lh-words">
                <h1 className="s-display s-lh-title">
                    {/* The heading as one sentence: read out, and shown
                        where the rolling one is not. */}
                    <span className="s-lh-plain">{l.hero.title}</span>
                    <span className="s-lh-live" aria-hidden="true">
                        <span className="s-lh-line">
                            <span style={{ '--rise': 0 } as CSSProperties}>
                                {l.hero.lead}
                            </span>
                        </span>
                        <span className="s-lh-line">
                            <span
                                className="s-lh-second"
                                style={{ '--rise': 1 } as CSSProperties}
                            >
                                {l.hero.by && <span>{l.hero.by}</span>}
                                <span className="s-lh-roll">
                                    {roll.was >= 0 && (
                                        <em
                                            key={`out-${roll.was}-${roll.at}`}
                                            className="s-accent s-lh-word is-out"
                                        >
                                            {words[roll.was]}
                                        </em>
                                    )}
                                    <em
                                        key={`in-${roll.at}`}
                                        className={cn(
                                            's-accent s-lh-word',
                                            roll.was >= 0 && 'is-in',
                                        )}
                                    >
                                        {words[roll.at]}
                                    </em>
                                </span>
                            </span>
                        </span>
                    </span>
                </h1>
                <p
                    className="s-lh-intro s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    {l.hero.intro}
                </p>
            </div>

            <div className="s-lh-bg" aria-hidden="true">
                <picture>
                    <source
                        media="(min-width: 760px)"
                        srcSet={`${wide}-960.webp 960w, ${wide}-1920.webp 1920w`}
                        sizes="(min-width: 1921px) 1316px, 69vw"
                    />
                    <img
                        src={`${near}-640.webp`}
                        srcSet={`${near}-640.webp 640w, ${near}-1280.webp 1280w`}
                        sizes="(min-width: 680px) 680px, 100vw"
                        alt=""
                        decoding="async"
                    />
                </picture>
            </div>

            <div className="s-wrap s-lh-foot">
                <ul
                    className={cn('s-rail', held && 'is-held')}
                    aria-label={l.hero.panel}
                    style={{ '--dwell': `${DWELL}ms` } as CSSProperties}
                    onPointerEnter={() => setHeld(true)}
                    onPointerLeave={() => setHeld(false)}
                    onFocus={() => setHeld(true)}
                    onBlur={() => setHeld(false)}
                >
                    {l.terms.map((term, index) => (
                        <li
                            key={term.id}
                            className={cn(
                                's-rise',
                                index === roll.at && 'is-on',
                            )}
                            style={{ '--rise': 4 + index } as CSSProperties}
                        >
                            <button
                                type="button"
                                onPointerEnter={() => go(index)}
                                onFocus={() => go(index)}
                                onClick={() => onTerm(TERM_IDS[index])}
                            >
                                <span className="s-rail-no" aria-hidden="true">
                                    {pad(index + 1)}
                                </span>
                                <span className="s-rail-name">{term.name}</span>
                                <bdi className="s-rail-span">{term.span}</bdi>
                                <ArrowDown aria-hidden="true" />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/**
 * The term planner. A scale runs from one day to three years; over it
 * stands a bar for each length of hire, as tall as a working day costs
 * against the daily rate, so the steps down from term to term can be seen.
 * Dragging the scale moves a marker along the bars, and the dark panel
 * beside it names the term that length falls under, with its hours, its
 * invoicing and its notice.
 *
 * The first time it scrolls into view the bars rise and the marker walks
 * from one day to three months, to show that it moves. It stops doing so
 * the moment the visitor chooses a length themselves.
 */
export function TermPlanner({
    stop,
    onPick,
    onTerm,
    show,
}: {
    /** The stop the scale is on: an index into STOPS. */
    stop: number;
    /** The visitor moves the scale. */
    onPick: (stop: number) => void;
    /** The visitor chooses a term by name. */
    onTerm: (term: TermId) => void;
    /**
     * The planner moves the scale itself. It answers false, and nothing
     * moves, once the visitor has chosen.
     */
    show: (stop: number) => boolean;
}) {
    const { t, href } = useLocale();
    const l = t.leasing;
    const [ref, arrival] = useArrival<HTMLDivElement>(0.3);
    const term = STOPS[stop];
    const index = TERM_IDS.indexOf(term);
    const info = l.terms[index];
    const [figure, unit] = l.stops[stop];
    const saving = termSaving(term);
    const tag = saving
        ? l.planner.less.replace('{n}', String(saving))
        : l.planner.base;
    const facts = PLANNER_ROWS.flatMap((id) => {
        const row = l.sheet.rows.find((item) => item.id === id);

        if (!row) {
            return [];
        }

        const value =
            id !== 'rate'
                ? row.values[index]
                : saving
                  ? fill(l.planner.lower, term)
                  : l.planner.base;

        return [{ id, label: row.label, value }];
    });

    useEffect(() => {
        if (!arrival) {
            return;
        }

        // Rest at one day until the planner is seen, then walk up.
        if (!show(0) || arrival === 'wait') {
            return;
        }

        let at = 0;
        let timer = window.setTimeout(function step() {
            at += 1;

            if (show(at) && at < DEFAULT_STOP) {
                timer = window.setTimeout(step, 95);
            }
        }, 1050);

        return () => window.clearTimeout(timer);
    }, [arrival, show]);

    return (
        <section id="planner" className="s-pad">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={l.planner.label}
                    lines={l.planner.lines}
                    intro={l.planner.intro}
                />

                <div
                    ref={ref}
                    className={cn('s-plan', arrival && `is-${arrival}`)}
                    style={
                        {
                            '--count': STOPS.length,
                            '--at': stop,
                            '--rate': TERM_RATE[term] / 100,
                        } as CSSProperties
                    }
                >
                    <div className="s-plan-main">
                        <div className="s-plan-top">
                            <p className="s-plan-read">
                                <span>{l.planner.length}</span>
                                <b className="s-num">
                                    <bdi key={stop}>
                                        {figure}
                                        {unit && <small>{unit}</small>}
                                    </bdi>
                                </b>
                            </p>
                            <p className="s-plan-key">{l.planner.chart}</p>
                        </div>

                        <div className="s-plan-chart" aria-hidden="true">
                            <span className="s-plan-base">
                                <i>{l.planner.base}</i>
                            </span>
                            <span className="s-plan-tag">{tag}</span>
                            <span className="s-plan-pin" />
                            <div className="s-plan-bars">
                                {STOPS.map((id, at) => (
                                    <span
                                        key={at}
                                        className={cn(
                                            's-plan-bar',
                                            id === term && 'is-term',
                                            at === stop && 'is-on',
                                        )}
                                        style={
                                            {
                                                '--h': TERM_RATE[id] / 100,
                                                '--i': at,
                                            } as CSSProperties
                                        }
                                        onClick={() => onPick(at)}
                                    />
                                ))}
                            </div>
                        </div>

                        <input
                            type="range"
                            className="s-plan-range"
                            min={0}
                            max={STOPS.length - 1}
                            step={1}
                            value={stop}
                            aria-label={l.planner.length}
                            aria-valuetext={`${figure} ${unit}`.trim()}
                            onChange={(event) =>
                                onPick(Number(event.target.value))
                            }
                        />

                        <div
                            className="s-plan-zones"
                            role="group"
                            aria-label={l.planner.term}
                        >
                            {l.terms.map((item, at) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className="s-plan-zone"
                                    style={
                                        {
                                            '--n': termSpan(TERM_IDS[at]),
                                        } as CSSProperties
                                    }
                                    aria-pressed={at === index}
                                    onClick={() => onTerm(TERM_IDS[at])}
                                >
                                    <b>{item.name}</b>
                                    <span>{item.span}</span>
                                </button>
                            ))}
                        </div>

                        <p className="s-plan-note">{l.planner.note}</p>
                    </div>

                    <aside className="s-plan-side s-on-dark">
                        <p className="s-eyebrow s-eyebrow-bare">
                            {l.planner.term}
                        </p>
                        {/* Drawn afresh for each term, so it comes in
                            again when the scale crosses into another. */}
                        <div
                            key={term}
                            className="s-plan-swap"
                            aria-live="polite"
                        >
                            <h3 className="s-display s-plan-name">
                                {info.name}
                                {term === 'monthly' && (
                                    <span className="s-plan-flag">
                                        {l.flag}
                                    </span>
                                )}
                            </h3>
                            <p className="s-plan-line">{info.line}</p>
                            <dl className="s-plan-facts">
                                {facts.map((fact, at) => (
                                    <div
                                        key={fact.id}
                                        style={{ '--i': at } as CSSProperties}
                                    >
                                        <dt>{fact.label}</dt>
                                        <dd>{fact.value}</dd>
                                    </div>
                                ))}
                            </dl>
                            <p className="s-plan-next">
                                <TrendingDown aria-hidden="true" />
                                {info.next}
                            </p>
                        </div>
                        <ButtonLink
                            href={`${href('/quote')}?duration=${term}`}
                            size="lg"
                            className="s-plan-cta"
                        >
                            {info.quote}
                        </ButtonLink>
                    </aside>
                </div>
            </div>
        </section>
    );
}

/**
 * The four terms side by side: one row for each thing that differs
 * between them. The column of the term chosen on the planner is raised on
 * a yellow-edged card that slides across when another is chosen, here or
 * there. On small screens the terms become tabs over a single column.
 */
export function TermSheet({
    term,
    onTerm,
}: {
    term: TermId;
    onTerm: (term: TermId) => void;
}) {
    const { t, href } = useLocale();
    const l = t.leasing;
    const [ref, arrival] = useArrival<HTMLDivElement>(0.12);
    const col = TERM_IDS.indexOf(term);

    return (
        <section id="terms" className="s-mist s-pad">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={l.sheet.label}
                    lines={l.sheet.lines}
                    intro={l.sheet.intro}
                />

                <div
                    ref={ref}
                    role="table"
                    aria-label={plain(l.sheet.lines.join(' '))}
                    className={cn('s-sheet', arrival && `is-${arrival}`)}
                    style={{ '--col': col } as CSSProperties}
                >
                    <span className="s-sheet-glow" aria-hidden="true" />

                    <div role="row" className="s-sheet-row s-sheet-head">
                        <span role="columnheader" className="s-sheet-corner">
                            {l.sheet.corner}
                        </span>
                        {l.terms.map((item, at) => (
                            <span
                                key={item.id}
                                role="columnheader"
                                className={cn(at === col && 'is-on')}
                            >
                                <button
                                    type="button"
                                    aria-pressed={at === col}
                                    onClick={() => onTerm(TERM_IDS[at])}
                                >
                                    <b>{item.name}</b>
                                    <small>{item.span}</small>
                                    {TERM_IDS[at] === 'monthly' && (
                                        <i>{l.flag}</i>
                                    )}
                                </button>
                            </span>
                        ))}
                    </div>

                    {l.sheet.rows.map((row, at) => (
                        <div
                            key={row.id}
                            role="row"
                            className="s-sheet-row"
                            style={{ '--r': at + 1 } as CSSProperties}
                        >
                            <span role="rowheader">{row.label}</span>
                            {row.values.map((value, i) => (
                                <span
                                    key={TERM_IDS[i]}
                                    role="cell"
                                    className={cn(i === col && 'is-on')}
                                >
                                    {fill(value, TERM_IDS[i])}
                                </span>
                            ))}
                        </div>
                    ))}

                    <div
                        role="row"
                        className="s-sheet-row s-sheet-foot"
                        style={
                            {
                                '--r': l.sheet.rows.length + 1,
                            } as CSSProperties
                        }
                    >
                        <span role="cell" />
                        {l.terms.map((item, at) => (
                            <span
                                key={item.id}
                                role="cell"
                                className={cn(at === col && 'is-on')}
                            >
                                <Link
                                    href={`${href('/quote')}?duration=${TERM_IDS[at]}`}
                                    className="s-sheet-go"
                                >
                                    {item.quote}
                                    <ArrowRight
                                        className="s-flip"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </span>
                        ))}
                    </div>
                </div>

                <p className="s-sheet-note">{l.sheet.note}</p>
            </div>
        </section>
    );
}

const coverIcons: Record<CoverId, LucideIcon> = {
    machine: BadgeCheck,
    operator: HardHat,
    checks: ClipboardCheck,
    timesheet: ClipboardList,
    service: Wrench,
    breakdown: PhoneCall,
    insurance: ShieldCheck,
    ground: Layers,
    passes: IdCard,
    fuel: Fuel,
    supervisor: Users,
};

/**
 * Who brings what. Two lists on a dark band, KLC's and the customer's,
 * and a switch between the two ways to hire: with KLC's operator, or the
 * machine alone. Throwing the switch sends the operator, the daily checks
 * and the timesheet across to the other list, each line travelling from
 * where it was to where it now belongs. Under the lists, what can be
 * added to any hire.
 */
export function HireCover() {
    const { t } = useLocale();
    const c = t.leasing.cover;
    const [mode, setMode] = useState<HireMode>('crewed');
    // Lines that changed hands are marked once the switch has been used.
    const [thrown, setThrown] = useState(false);
    const lists = useRef<HTMLDivElement>(null);
    // Where each line stood just before the switch was thrown.
    const before = useRef(new Map<string, DOMRect>());

    const choose = (next: HireMode) => {
        if (next === mode) {
            return;
        }

        before.current.clear();
        lists.current
            ?.querySelectorAll<HTMLElement>('[data-part]')
            .forEach((el) =>
                before.current.set(
                    el.dataset.part ?? '',
                    el.getBoundingClientRect(),
                ),
            );
        setThrown(true);
        setMode(next);
    };

    // Each line starts from where it stood and travels to its new place.
    useLayoutEffect(() => {
        const was = before.current;

        if (was.size && !noMotion()) {
            lists.current
                ?.querySelectorAll<HTMLElement>('[data-part]')
                .forEach((el) => {
                    const from = was.get(el.dataset.part ?? '');

                    if (!from) {
                        return;
                    }

                    const to = el.getBoundingClientRect();
                    const dx = from.left - to.left;
                    const dy = from.top - to.top;

                    if (Math.abs(dx) < 1 && Math.abs(dy) < 1) {
                        return;
                    }

                    el.animate(
                        [
                            { transform: `translate(${dx}px, ${dy}px)` },
                            { transform: 'translate(0, 0)' },
                        ],
                        {
                            duration: Math.abs(dx) > 1 ? 780 : 560,
                            easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
                        },
                    );
                });
        }

        was.clear();
    }, [mode]);

    const sides = (['ours', 'yours'] as const).map((side) => ({
        side,
        title: c[side],
        parts: COVER.filter((part) => part[mode] === side),
    }));

    return (
        <section id="cover" className="s-band s-on-dark s-pad">
            <div className="s-wrap">
                <div className="s-cover">
                    <div data-reveal>
                        <p className="s-eyebrow">{c.label}</p>
                        <h2 className="s-display s-h2 mt-4">
                            <Lines lines={c.lines} />
                        </h2>
                        <p className="s-lead mt-5 max-w-[46ch]">{c.intro}</p>

                        <div
                            className="s-switch"
                            role="group"
                            aria-label={c.switch}
                            data-mode={mode}
                        >
                            {(['crewed', 'bare'] as const).map((id) => (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={mode === id}
                                    onClick={() => choose(id)}
                                >
                                    {c.modes[id]}
                                </button>
                            ))}
                        </div>
                        <p className="s-cover-note">{c.note}</p>
                    </div>

                    <div ref={lists} className="s-cover-lists" data-reveal>
                        {sides.map(({ side, title, parts }) => (
                            <div
                                key={side}
                                className={cn('s-cover-list', `is-${side}`)}
                            >
                                <h3>
                                    {title}
                                    <bdi className="s-num">
                                        <span key={parts.length}>
                                            {parts.length}
                                        </span>
                                    </bdi>
                                </h3>
                                <ul>
                                    {parts.map((part) => {
                                        const Icon = coverIcons[part.id];
                                        const moves = part.crewed !== part.bare;

                                        return (
                                            <li
                                                key={part.id}
                                                data-part={part.id}
                                                className={cn(
                                                    moves &&
                                                        thrown &&
                                                        'is-moved',
                                                )}
                                            >
                                                <span className="s-cover-ico">
                                                    <Icon aria-hidden="true" />
                                                </span>
                                                {c.items[part.id]}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="s-extras" data-reveal>
                    <p>{c.extrasLabel}</p>
                    <ul>
                        {c.extras.map((extra) => (
                            <li key={extra}>
                                <Plus aria-hidden="true" />
                                {extra}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

const runIcons = [FileSignature, Truck, Timer, Repeat, ReceiptText];

/**
 * A hire from the order to the invoice, in five steps along a line. The
 * line fills as the page is scrolled and each step it reaches lights up
 * and is handed its piece of paper. The stretch during which hire is
 * charged, from the machine reaching site to its off-hire, is drawn as
 * barrier tape.
 */
export function HireRun() {
    const { t } = useLocale();
    const { url } = usePage();
    const r = t.leasing.run;
    const count = r.steps.length;
    const list = useRef<HTMLOListElement>(null);
    // Every step is lit until the page is running and takes over.
    const [lit, setLit] = useState(count);

    useScrollFrame(() => {
        const el = list.current;

        if (!el) {
            return;
        }

        let part = 1;

        if (!noMotion()) {
            const box = el.getBoundingClientRect();
            const screen = window.innerHeight;
            // Side by side the steps fill as the row crosses the middle
            // of the screen; stacked, as the list is read down.
            const across = window.matchMedia('(min-width: 1024px)').matches;
            const span = across ? screen * 0.42 : box.height + screen * 0.1;

            part = Math.min(1, Math.max(0, (screen * 0.86 - box.top) / span));
        }

        el.style.setProperty('--p', part.toFixed(4));
        setLit(part <= 0 ? 0 : Math.min(count, Math.floor(part * count) + 1));
    }, url);

    return (
        <section id="run" className="s-pad">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={r.label}
                    lines={r.lines}
                    intro={r.intro}
                />

                <ol
                    ref={list}
                    className="s-run"
                    style={{ '--n': count } as CSSProperties}
                >
                    {r.steps.map((step, at) => {
                        const Icon = runIcons[at] ?? FileText;

                        return (
                            <li
                                key={step.title}
                                className={cn(
                                    's-run-step',
                                    HIRE_STEPS.includes(at) && 'is-hire',
                                )}
                                data-lit={at < lit}
                                style={{ '--i': at } as CSSProperties}
                            >
                                <span className="s-run-node" aria-hidden="true">
                                    <Icon />
                                </span>
                                {at === HIRE_STEPS[0] && (
                                    <span className="s-run-meter">
                                        {r.charged}
                                    </span>
                                )}
                                <bdi className="s-run-num s-num">
                                    {pad(at + 1)}
                                </bdi>
                                <h3>{step.title}</h3>
                                <p>{step.body}</p>
                                <span className="s-run-paper">
                                    <FileText aria-hidden="true" />
                                    {step.paper}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            </div>
        </section>
    );
}
