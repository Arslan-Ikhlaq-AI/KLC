import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    ButtonArrow,
    ButtonLink,
    renderAccent,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { FRAMES } from '@/site/hero-crane-frames';
import { useLocale } from '@/site/i18n';

const BASE = '/media/hero-crane';

/**
 * The pinned scroll is split between four cranes. These are the middles
 * of the three changes from one crane to the next, as shares of the
 * scroll, and half the length of a change.
 */
const CUTS = [0.15, 0.51, 0.87];
const HALF = 0.055;
const EDGES = [0, ...CUTS, 1];

/** The two filmed cranes: which stage each is, and the scroll it turns over. */
const FILMS = [
    {
        key: 'a' as const,
        stage: 1,
        from: CUTS[0] - HALF * 0.5,
        to: CUTS[1] + HALF * 0.4,
    },
    {
        key: 'b' as const,
        stage: 2,
        from: CUTS[1] - HALF * 0.5,
        to: CUTS[2] + HALF * 0.4,
    },
];

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const inOut = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const out = (t: number) => 1 - Math.pow(1 - t, 3);

/** Frames in the order to fetch them: a few across the turn first, then the rest. */
function fetchOrder(count: number): number[] {
    const seen = new Set<number>();
    const order: number[] = [];

    for (const step of [8, 4, 2, 1]) {
        for (let i = 0; i < count; i += step) {
            if (!seen.has(i)) {
                seen.add(i);
                order.push(i);
            }
        }
    }

    return order;
}

type Film = {
    count: number;
    images: (HTMLImageElement | undefined)[];
    canvas: HTMLCanvasElement | null;
    want: number;
    shown: number;
};

/**
 * The opening of the home page: a light stage that stays on screen while
 * the page is scrolled. A real crane stands on the right and the words
 * for it on the left. Scrolling walks through four cranes: a 100 t truck
 * crane, a 150 t all-terrain crane seen driving past (the scroll turns
 * the camera round it), the same crane set up on its outriggers, and a
 * 50 t truck crane. Each has its own heading, text and links.
 *
 * The cranes are photographs and film frames cut out of their
 * backgrounds, with maker and model names taken off. Where the stage
 * cannot be pinned (reduced motion, very short screens) only the first
 * crane and its text are shown.
 */
export function HeroCrane() {
    const { t, href } = useLocale();
    const copy = t.heroCrane;
    const [stage, setStage] = useState(0);
    const track = useRef<HTMLDivElement>(null);
    const pin = useRef<HTMLDivElement>(null);
    const layers = useRef<(HTMLDivElement | null)[]>([]);
    const fills = useRef<(HTMLSpanElement | null)[]>([]);
    const canvases = useRef<(HTMLCanvasElement | null)[]>([]);

    useEffect(() => {
        const trackEl = track.current;
        const pinEl = pin.current;

        if (!trackEl || !pinEl) {
            return;
        }

        const small = window.matchMedia('(max-width: 760px)').matches;
        const size = small ? FRAMES.small : FRAMES.large;
        const films: Film[] = FILMS.map((film, i) => ({
            count: FRAMES[film.key],
            images: [],
            canvas: canvases.current[i],
            want: 0,
            shown: -1,
        }));

        let raf = 0;
        let target = 0;
        let current = 0;
        let last = 0;
        let shownStage = 0;
        let pinned = false;
        let fetching = false;
        let gone = false;

        /** Draws the fetched frame nearest to the one wanted. */
        const draw = (film: Film) => {
            const { canvas, images, want, count } = film;

            if (!canvas) {
                return;
            }

            let pick = -1;

            for (let d = 0; d < count && pick < 0; d++) {
                if (images[want - d]) {
                    pick = want - d;
                } else if (images[want + d]) {
                    pick = want + d;
                }
            }

            if (pick < 0 || pick === film.shown) {
                return;
            }

            const image = images[pick]!;

            if (canvas.width !== image.naturalWidth) {
                canvas.width = image.naturalWidth;
                canvas.height = image.naturalHeight;
            }

            const ctx = canvas.getContext('2d');

            if (!ctx) {
                return;
            }

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(image, 0, 0);
            film.shown = pick;
        };

        /** Fetches the film frames, a few at a time, first film first. */
        const fetchFrames = () => {
            if (fetching) {
                return;
            }

            fetching = true;

            const queue: [Film, string, number][] = [];

            FILMS.forEach((film, i) => {
                for (const n of fetchOrder(films[i].count)) {
                    queue.push([films[i], film.key, n]);
                }
            });

            const next = () => {
                const job = queue.shift();

                if (!job || gone) {
                    return;
                }

                const [film, key, n] = job;
                const image = new Image();

                image.decoding = 'async';
                image.onload = () => {
                    film.images[n] = image;
                    draw(film);
                    next();
                };
                image.onerror = next;
                image.src = `${BASE}/${key}/${size}/${String(n).padStart(3, '0')}.webp`;
            };

            for (let i = 0; i < 4; i++) {
                next();
            }
        };

        const paint = (p: number) => {
            // Each crane comes on from the side and leaves by the other.
            layers.current.forEach((layer, k) => {
                if (!layer) {
                    return;
                }

                const enter =
                    k === 0
                        ? 1
                        : out(
                              clamp(
                                  (p - (CUTS[k - 1] - HALF * 0.3)) /
                                      (HALF * 1.2),
                              ),
                          );
                const leave =
                    k === CUTS.length
                        ? 0
                        : inOut(clamp((p - (CUTS[k] - HALF)) / (HALF * 0.95)));

                layer.style.setProperty('--e', enter.toFixed(4));
                layer.style.setProperty('--l', leave.toFixed(4));
                layer.style.visibility =
                    enter > 0.001 && leave < 0.999 ? 'visible' : 'hidden';
            });

            // The filmed cranes turn with the scroll.
            FILMS.forEach((film, i) => {
                const f = clamp((p - film.from) / (film.to - film.from));

                films[i].want = Math.round(f * (films[i].count - 1));
                draw(films[i]);
            });

            // The line under each stage's name fills as it is passed.
            fills.current.forEach((fill, k) => {
                fill?.style.setProperty(
                    '--f',
                    clamp((p - EDGES[k]) / (EDGES[k + 1] - EDGES[k])).toFixed(
                        4,
                    ),
                );
            });

            pinEl.style.setProperty('--p', p.toFixed(4));

            const now = CUTS.filter((cut) => p >= cut).length;

            if (now !== shownStage) {
                shownStage = now;
                setStage(now);
            }
        };

        const measure = () => {
            const span = trackEl.offsetHeight - pinEl.offsetHeight;

            pinned = span > 40 && getComputedStyle(pinEl).position === 'sticky';
            target = pinned
                ? clamp(-trackEl.getBoundingClientRect().top / span)
                : 0;

            if (pinned) {
                fetchFrames();
            }
        };

        const tick = (time: number) => {
            const dt = Math.min(0.05, (time - last) / 1000);

            last = time;
            current += (target - current) * (1 - Math.exp(-dt * 9));

            if (Math.abs(target - current) < 0.0004) {
                current = target;
            }

            paint(current);
            raf = current === target ? 0 : requestAnimationFrame(tick);
        };

        const kick = () => {
            measure();

            if (!raf) {
                last = performance.now();
                raf = requestAnimationFrame(tick);
            }
        };

        measure();
        current = target;
        paint(current);

        window.addEventListener('scroll', kick, { passive: true });
        window.addEventListener('resize', kick);

        return () => {
            gone = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', kick);
            window.removeEventListener('resize', kick);
        };
    }, []);

    /** Scrolls to the point where a stage's crane has arrived. */
    const go = (k: number) => {
        const trackEl = track.current;
        const pinEl = pin.current;

        if (!trackEl || !pinEl) {
            return;
        }

        const span = trackEl.offsetHeight - pinEl.offsetHeight;
        const top = trackEl.getBoundingClientRect().top + window.scrollY;
        const at = k === 0 ? 0 : CUTS[k - 1] + HALF * 1.6;

        window.scrollTo({ top: top + at * span, behavior: 'smooth' });
    };

    const order = (i: number) => ({ '--i': i }) as CSSProperties;

    return (
        <section id="top" className="s-hx" data-stage={stage}>
            <div ref={track} className="s-hx-track">
                <div ref={pin} className="s-hx-pin">
                    <div className="s-hx-back" aria-hidden="true" />

                    {/* The cranes. */}
                    <div className="s-hx-stage">
                        <div className="s-hx-box">
                            <span className="s-hx-disc" aria-hidden="true" />
                            <span className="s-hx-floor" aria-hidden="true" />

                            {copy.stages.map((item, k) => {
                                const film = FILMS.findIndex(
                                    (f) => f.stage === k,
                                );
                                const still = k === 0 ? 's0' : 's3';

                                return (
                                    <div
                                        key={item.name}
                                        ref={(el) => {
                                            layers.current[k] = el;
                                        }}
                                        className={cn(
                                            's-hx-layer',
                                            k === 0 && 'is-first',
                                        )}
                                    >
                                        {film >= 0 ? (
                                            <canvas
                                                ref={(el) => {
                                                    canvases.current[film] = el;
                                                }}
                                                role="img"
                                                aria-label={item.tag}
                                            />
                                        ) : (
                                            <img
                                                src={`${BASE}/${still}-1000.webp`}
                                                srcSet={`${BASE}/${still}-1000.webp 1000w, ${BASE}/${still}-2200.webp 2200w`}
                                                sizes="(min-width: 900px) 62vw, 100vw"
                                                alt={item.tag}
                                                decoding="async"
                                                fetchPriority={
                                                    k === 0 ? 'high' : 'low'
                                                }
                                            />
                                        )}
                                    </div>
                                );
                            })}

                            {/* What the crane on show is. */}
                            <p className="s-hx-tags" aria-hidden="true">
                                {copy.stages.map((item, k) => (
                                    <span
                                        key={item.name}
                                        className={cn(k === stage && 'is-on')}
                                    >
                                        {item.tag}
                                    </span>
                                ))}
                            </p>
                        </div>
                    </div>

                    {/* The words for each crane. */}
                    <div className="s-wrap s-hx-inner">
                        <div className="s-hx-copies">
                            {copy.stages.map((item, k) => {
                                const first = k === 0;
                                const lines = first
                                    ? t.hero.lines
                                    : (item.lines ?? []);
                                const Title = first ? 'h1' : 'h2';

                                return (
                                    <div
                                        key={item.name}
                                        className={cn(
                                            's-hx-copy',
                                            k === stage && 'is-on',
                                            k < stage && 'is-past',
                                        )}
                                        inert={k !== stage}
                                    >
                                        <p
                                            className="s-eyebrow s-hx-fade"
                                            style={order(0)}
                                        >
                                            {first ? t.hero.label : item.name}
                                        </p>
                                        <Title className="s-display s-hx-title">
                                            {lines.map((line, i) => (
                                                <span
                                                    key={line}
                                                    className="s-hx-line"
                                                >
                                                    <span style={order(i)}>
                                                        {renderAccent(line)}
                                                    </span>
                                                </span>
                                            ))}
                                        </Title>
                                        <p
                                            className="s-hx-lede s-hx-fade"
                                            style={order(2)}
                                        >
                                            {first ? t.hero.body : item.body}
                                        </p>
                                        <div
                                            className="s-hx-actions s-hx-fade"
                                            style={order(3)}
                                        >
                                            {first && (
                                                <>
                                                    <ButtonLink
                                                        href={href('/quote')}
                                                        size="lg"
                                                    >
                                                        {t.hero.primary}
                                                    </ButtonLink>
                                                    <a
                                                        href="#fleet"
                                                        className="s-btn s-btn-outline s-btn-lg"
                                                    >
                                                        {t.hero.secondary}
                                                    </a>
                                                </>
                                            )}
                                            {k === 1 && (
                                                <a
                                                    href="#process"
                                                    className="s-btn s-btn-outline s-btn-lg"
                                                >
                                                    {item.link}
                                                    <ButtonArrow />
                                                </a>
                                            )}
                                            {k === 2 && (
                                                <a
                                                    href="#lifts"
                                                    className="s-btn s-btn-outline s-btn-lg"
                                                >
                                                    {item.link}
                                                    <ButtonArrow />
                                                </a>
                                            )}
                                            {k === 3 && (
                                                <>
                                                    <a
                                                        href="#fleet"
                                                        className="s-btn s-btn-primary s-btn-lg"
                                                    >
                                                        {t.hero.secondary}
                                                        <ButtonArrow />
                                                    </a>
                                                    <ButtonLink
                                                        href={href('/quote')}
                                                        variant="outline"
                                                        size="lg"
                                                        arrow={false}
                                                    >
                                                        {t.hero.primary}
                                                    </ButtonLink>
                                                </>
                                            )}
                                        </div>
                                        {first && (
                                            <ul
                                                className="s-hx-points s-hx-fade"
                                                style={order(4)}
                                            >
                                                {t.hero.points.map((point) => (
                                                    <li key={point}>{point}</li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Where in the four the page is; each name is a way to jump. */}
                    <div className="s-wrap s-hx-foot">
                        <nav className="s-hx-rail" aria-label={copy.rail}>
                            {copy.stages.map((item, k) => (
                                <button
                                    key={item.name}
                                    type="button"
                                    onClick={() => go(k)}
                                    className={cn(k === stage && 'is-on')}
                                    aria-current={
                                        k === stage ? 'step' : undefined
                                    }
                                >
                                    <span className="s-hx-rail-no">
                                        0{k + 1}
                                    </span>
                                    <span className="s-hx-rail-name">
                                        {item.name}
                                    </span>
                                    <span
                                        className="s-hx-rail-bar"
                                        aria-hidden="true"
                                    >
                                        <span
                                            ref={(el) => {
                                                fills.current[k] = el;
                                            }}
                                        />
                                    </span>
                                </button>
                            ))}
                        </nav>
                        <span className="s-hx-cue" aria-hidden="true">
                            {copy.scroll}
                            <i />
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
}
