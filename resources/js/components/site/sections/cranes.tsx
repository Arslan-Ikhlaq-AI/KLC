import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { ButtonLink, headingText } from '@/components/site/primitives';
import {
    PICTURES,
    craneSizes,
    cranesCopy,
    tonnesText,
} from '@/site/content/cranes';
import type { CraneKind } from '@/site/content/cranes';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

/** How long each size shows while the section moves through them itself. */
const DWELL = 5200;

/** The sizes in runs of one kind: truck cranes, then all-terrain. */
const RUNS = craneSizes.reduce<
    { kind: CraneKind; start: number; count: number }[]
>((runs, size, index) => {
    const last = runs.at(-1);

    if (last && last.kind === size.kind) {
        last.count += 1;
    } else {
        runs.push({ kind: size.kind, start: index, count: 1 });
    }

    return runs;
}, []);

const two = (value: number) => String(value).padStart(2, '0');

/**
 * A number that runs to its new value instead of jumping there: the size
 * written behind the crane counts up or down to the one chosen.
 */
function useRolling(target: number) {
    const [shown, setShown] = useState(target);
    const at = useRef(target);

    useEffect(() => {
        const start = at.current;

        if (start === target) {
            return;
        }

        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const began = performance.now();
        let frame = 0;

        const tick = (now: number) => {
            const part = still ? 1 : Math.min(1, (now - began) / 700);
            const value = Math.round(
                start + (target - start) * (1 - (1 - part) ** 3),
            );

            at.current = value;
            setShown(value);

            if (part < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [target]);

    return shown;
}

/**
 * The cranes KLC rents out, by size. A scale of the sizes runs across
 * the top, from 50 to 1,000 t, with a yellow mark that slides to the one
 * chosen. Under it the crane stands on the left, in front of its size
 * written large, and what it is for is on the right: its boom, how it
 * reaches the site and what it is hired to lift.
 *
 * Once it is on screen the section moves through the sizes by itself:
 * the mark fills while a size shows, then the next crane comes in from
 * the far side as the last one drives off, and the size behind it counts
 * up. It waits while the mouse is over it or the keyboard is in it, and
 * stops for good as soon as a size is chosen: by pressing it, by resting
 * the mouse on it, with the arrow keys or with the two arrows beside its
 * name. The round button beside those stops and starts it.
 */
export function Cranes() {
    const { t, href, locale, isRtl } = useLocale();
    const copy = cranesCopy[locale];
    const [pick, setPick] = useState({ index: 0, from: 0 });
    const [tour, setTour] = useState(false);
    const [held, setHeld] = useState(false);
    const [seen, setSeen] = useState(false);
    const [board, arrival] = useArrival<HTMLDivElement>(0.3);
    const rail = useRef<HTMLDivElement>(null);
    const rest = useRef(0);
    const size = craneSizes[pick.index];
    const step = pick.index < pick.from ? -1 : 1;
    const rolled = useRolling(size.tonnes);

    /** A size the visitor chose: the section stops moving by itself. */
    const choose = (index: number) => {
        const next = Math.max(0, Math.min(craneSizes.length - 1, index));

        setTour(false);
        setPick((now) =>
            now.index === next ? now : { index: next, from: now.index },
        );
    };

    // It starts moving through the sizes once it has come into view (and
    // not at all for a visitor who prefers no motion, for whom the
    // arrival stays unset).
    useEffect(() => {
        if (arrival === 'in') {
            setTour(true);
        }
    }, [arrival]);

    // ...and only while it is on screen.
    useEffect(() => {
        const el = board.current;

        if (!el) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => setSeen(entry.isIntersecting),
            { threshold: 0.35 },
        );

        observer.observe(el);

        return () => observer.disconnect();
    }, [board]);

    // On a narrow screen the scale is wider than the window: keep the
    // chosen size in the middle of what shows.
    useEffect(() => {
        const box = rail.current;
        const tab = box?.querySelector<HTMLElement>('[aria-selected="true"]');

        if (!box || !tab || box.scrollWidth <= box.clientWidth) {
            return;
        }

        const boxEdge = box.getBoundingClientRect();
        const tabEdge = tab.getBoundingClientRect();

        box.scrollBy({
            left:
                tabEdge.left +
                tabEdge.width / 2 -
                (boxEdge.left + boxEdge.width / 2),
            behavior: 'smooth',
        });
    }, [pick.index]);

    useEffect(() => () => window.clearTimeout(rest.current), []);

    const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
        const forward = isRtl ? 'ArrowLeft' : 'ArrowRight';
        const back = isRtl ? 'ArrowRight' : 'ArrowLeft';
        const next =
            event.key === forward
                ? pick.index + 1
                : event.key === back
                  ? pick.index - 1
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? craneSizes.length - 1
                      : null;

        if (next === null) {
            return;
        }

        event.preventDefault();
        choose(next);

        const tabs =
            event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]');

        tabs[Math.max(0, Math.min(tabs.length - 1, next))]?.focus();
    };

    const Smaller = isRtl ? ArrowRight : ArrowLeft;
    const Larger = isRtl ? ArrowLeft : ArrowRight;

    return (
        <section
            id="cranes"
            className="s-cr s-mist s-pad"
            aria-labelledby="cranes-title"
        >
            <div className="s-wrap">
                <header className="s-cr-head" data-reveal>
                    <p className="s-eyebrow">{copy.label}</p>
                    <h2 id="cranes-title" className="s-display s-h2 s-cr-title">
                        {headingText(copy.lines)}
                    </h2>
                    <p className="s-lead s-cr-intro">{copy.intro}</p>
                </header>

                <div
                    ref={board}
                    className="s-cr-body"
                    data-arrival={arrival}
                    data-tour={tour ? (seen && !held ? 'run' : 'held') : 'off'}
                    style={
                        {
                            '--n': craneSizes.length,
                            '--i': pick.index,
                            '--step': step,
                            '--dwell': `${DWELL}ms`,
                        } as CSSProperties
                    }
                    onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') {
                            setHeld(true);
                        }
                    }}
                    onPointerLeave={() => setHeld(false)}
                    onFocus={() => setHeld(true)}
                    onBlur={(event) => {
                        if (
                            !event.currentTarget.contains(event.relatedTarget)
                        ) {
                            setHeld(false);
                        }
                    }}
                >
                    <div ref={rail} className="s-cr-rail-box">
                        <div
                            className="s-cr-rail"
                            role="tablist"
                            aria-label={copy.sizes}
                            onKeyDown={onKey}
                        >
                            {craneSizes.map((item, index) => (
                                <button
                                    key={item.tonnes}
                                    type="button"
                                    role="tab"
                                    id={`crane-tab-${item.tonnes}`}
                                    className="s-cr-tab"
                                    aria-selected={index === pick.index}
                                    aria-controls={`crane-panel-${item.tonnes}`}
                                    tabIndex={index === pick.index ? 0 : -1}
                                    style={{ '--at': index } as CSSProperties}
                                    onClick={() => choose(index)}
                                    onPointerEnter={(event) => {
                                        if (event.pointerType !== 'mouse') {
                                            return;
                                        }

                                        window.clearTimeout(rest.current);
                                        rest.current = window.setTimeout(
                                            () => choose(index),
                                            140,
                                        );
                                    }}
                                    onPointerLeave={() =>
                                        window.clearTimeout(rest.current)
                                    }
                                >
                                    <bdi>{tonnesText(item.tonnes, locale)}</bdi>
                                    <small>{copy.unit}</small>
                                </button>
                            ))}
                            <span className="s-cr-mark" aria-hidden="true">
                                <i
                                    key={pick.index}
                                    onAnimationEnd={(event) => {
                                        if (
                                            event.animationName === 's-cr-fill'
                                        ) {
                                            setPick((now) => ({
                                                index:
                                                    (now.index + 1) %
                                                    craneSizes.length,
                                                from: now.index,
                                            }));
                                        }
                                    }}
                                />
                            </span>
                        </div>
                        <div className="s-cr-kinds" aria-hidden="true">
                            {RUNS.map((run) => (
                                <span
                                    key={run.kind}
                                    className="s-cr-kind"
                                    data-on={run.kind === size.kind}
                                    style={{
                                        gridColumn: `${run.start + 1} / span ${run.count}`,
                                    }}
                                >
                                    <span>{copy.kinds[run.kind].many}</span>
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="s-cr-board">
                        <div className="s-cr-stage" aria-hidden="true">
                            <bdi
                                className="s-cr-ghost s-num"
                                data-len={
                                    tonnesText(size.tonnes, locale).length
                                }
                            >
                                {tonnesText(rolled, locale)}
                            </bdi>
                            {craneSizes.map((item, index) => {
                                const picture = PICTURES[item.picture];
                                const [small, large] = picture.widths;
                                const file = `/media/cranes/${item.picture}`;

                                return (
                                    <img
                                        key={item.tonnes}
                                        className="s-cr-pic"
                                        data-state={
                                            index === pick.index
                                                ? 'on'
                                                : index === pick.from
                                                  ? 'out'
                                                  : 'off'
                                        }
                                        src={`${file}-${small}.webp`}
                                        srcSet={`${file}-${small}.webp ${small}w, ${file}-${large}.webp ${large}w`}
                                        sizes="(min-width: 961px) 48vw, 96vw"
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        style={
                                            {
                                                '--span': picture.span,
                                                '--ratio': picture.ratio,
                                                '--under': picture.under,
                                            } as CSSProperties
                                        }
                                    />
                                );
                            })}
                        </div>

                        <div className="s-cr-info">
                            <div className="s-cr-panels">
                                {craneSizes.map((item, index) => (
                                    <div
                                        key={item.tonnes}
                                        role="tabpanel"
                                        id={`crane-panel-${item.tonnes}`}
                                        aria-labelledby={`crane-tab-${item.tonnes}`}
                                        className="s-cr-panel"
                                        data-on={index === pick.index}
                                    >
                                        <h3 className="s-cr-name">
                                            {copy.title(
                                                item.tonnes,
                                                copy.kinds[item.kind].one,
                                            )}
                                        </h3>
                                        <p className="s-cr-line">
                                            {item.line[locale]}
                                        </p>
                                        <dl className="s-cr-facts">
                                            <div>
                                                <dt>{copy.facts.boom}</dt>
                                                <dd>
                                                    <bdi>
                                                        {item.boom[locale]}
                                                    </bdi>
                                                    <span
                                                        className="s-cr-gauge"
                                                        aria-hidden="true"
                                                        style={
                                                            {
                                                                '--reach':
                                                                    item.reach /
                                                                    100,
                                                            } as CSSProperties
                                                        }
                                                    >
                                                        <i />
                                                    </span>
                                                </dd>
                                            </div>
                                            <div>
                                                <dt>{copy.facts.arrives}</dt>
                                                <dd>{item.arrives[locale]}</dd>
                                            </div>
                                            <div>
                                                <dt>{copy.facts.jobs}</dt>
                                                <dd>
                                                    {copy.list(
                                                        item.jobs[locale],
                                                    )}
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>
                                ))}
                            </div>

                            <div className="s-cr-go">
                                <ButtonLink
                                    href={`${href('/quote')}?equipment=mobile-cranes&size=${size.tonnes}`}
                                >
                                    {copy.quote}
                                </ButtonLink>
                                <div className="s-cr-steps">
                                    <button
                                        type="button"
                                        className="s-cr-step s-cr-tour"
                                        aria-label={
                                            tour
                                                ? copy.tour.stop
                                                : copy.tour.start
                                        }
                                        onClick={() => setTour((now) => !now)}
                                    >
                                        {tour ? (
                                            <Pause aria-hidden="true" />
                                        ) : (
                                            <Play aria-hidden="true" />
                                        )}
                                    </button>
                                    <span
                                        className="s-cr-count s-num"
                                        aria-hidden="true"
                                    >
                                        <b>{two(pick.index + 1)}</b>
                                        {` / ${two(craneSizes.length)}`}
                                    </span>
                                    <button
                                        type="button"
                                        className="s-cr-step"
                                        aria-label={copy.smaller}
                                        disabled={pick.index === 0}
                                        onClick={() => choose(pick.index - 1)}
                                    >
                                        <Smaller aria-hidden="true" />
                                    </button>
                                    <button
                                        type="button"
                                        className="s-cr-step"
                                        aria-label={copy.larger}
                                        disabled={
                                            pick.index === craneSizes.length - 1
                                        }
                                        onClick={() => choose(pick.index + 1)}
                                    >
                                        <Larger aria-hidden="true" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <p className="s-cr-foot">
                        <span>{copy.note}</span>
                        <span className="s-cr-unsure">
                            {copy.unsure}{' '}
                            <a href="#estimator">{t.estimator.label}</a>
                        </span>
                    </p>
                </div>
            </div>
        </section>
    );
}
