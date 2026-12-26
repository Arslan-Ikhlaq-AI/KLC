import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    ButtonArrow,
    ButtonLink,
    renderAccent,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { REEL } from '@/site/hero-crane-frames';
import { useLocale } from '@/site/i18n';

const BASE = '/media/hero-reel';

/**
 * The pinned scroll is one film of four shots. These are the three cuts
 * from one shot to the next, as shares of the scroll, and the length of
 * each half of a cut: a shot fades out up to the cut and the next fades
 * in after it, so two cranes are never seen through one another.
 */
const CUTS = [0.11, 0.5, 0.85];
const HALF = 0.036;

/** The four shots, in order: a still photograph or a run of film frames. */
const SHOTS = [
    { still: 's0', film: null },
    { still: null, film: 'a' as const },
    { still: null, film: 'b' as const },
    { still: 's3', film: null },
];

/**
 * The place behind each shot: a photograph of the Emirates toned to the
 * theme (backs.py in storage/app/hero-film/crane-hero makes them, all on
 * one sheet of 2400 x 1350 with the ground line 64% down). `focus` is how
 * far across the sheet its subject stands, which is kept in view where
 * the screen shows only part of the sheet.
 */
const BACKS = [
    { name: 'back-1', focus: 0.84 }, // Dubai at dawn, the Burj Khalifa
    { name: 'back-2', focus: 0.45 }, // sunrise over the desert
    { name: 'back-3', focus: 0.72 }, // towers going up, Sheikh Zayed Road
    { name: 'back-4', focus: 0.56 }, // a highway through the dunes
];

/** How far down the cranes' sheet their ground line lies. */
const GROUND_LINE = 0.74;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const soft = (t: number) => t * t * (3 - 2 * t);

/** Frames in the order to fetch them: a few across the shot first, then the rest. */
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
    loaded: number;
    images: (HTMLImageElement | undefined)[];
    canvas: HTMLCanvasElement | null;
    share: number;
    drawn: string;
};

/**
 * The opening of the home page as a film the scroll plays: a
 * full-screen picture in the manner of the site's template, the menu
 * clear over it, a real crane on the right and its words on the left.
 * Behind each crane is a photograph of the Emirates, toned to the
 * theme's slate and coming up out of it: Dubai at dawn, sunrise over the
 * desert, towers going up at dusk, a highway through the dunes.
 *
 * At the top of the page it rests on its first frame. Scrolling plays it
 * while the picture stays on screen: a 100 t truck crane, a 150 t
 * all-terrain crane turning as the camera goes round it, the same crane
 * set up on its outriggers, and a 50 t truck crane, each fading into
 * the next with its own heading and text. The place behind dissolves
 * with each cut and moves a little all the while, as a camera would.
 * Nothing sits along its foot. When the film is over the picture scrolls
 * away with the page like any other section, and only when all of it has
 * gone does the menu turn to its paper bar.
 *
 * It is not a video file: the cranes are photographs and film frames cut
 * out of their backgrounds (maker and model names taken off), drawn on a
 * canvas over the photographs. Where the picture cannot be pinned
 * (reduced motion, very short screens) only the first crane, its place
 * and its text are shown.
 */
export function HeroReel() {
    const { t, href } = useLocale();
    const copy = t.heroCrane;
    const [stage, setStage] = useState(0);
    const track = useRef<HTMLDivElement>(null);
    const pin = useRef<HTMLDivElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const layers = useRef<(HTMLDivElement | null)[]>([]);
    const backs = useRef<(HTMLDivElement | null)[]>([]);
    const canvases = useRef<Record<string, HTMLCanvasElement | null>>({});
    const groundAt = useRef(0);

    /**
     * Tells the backdrops where the cranes stand: how far down the held
     * picture their ground line is. Each photograph hangs from that line,
     * so its horizon stays behind the wheels on every screen.
     */
    const level = () => {
        const pinEl = pin.current;
        const boxEl = box.current;

        if (!pinEl || !boxEl) {
            return;
        }

        const sheet = boxEl.getBoundingClientRect();
        const at =
            sheet.top -
            pinEl.getBoundingClientRect().top +
            sheet.height * GROUND_LINE;

        if (Math.abs(at - groundAt.current) > 0.5) {
            groundAt.current = at;
            pinEl.style.setProperty('--hr-hy', `${at.toFixed(1)}px`);
        }
    };

    // Before the first paint, so the photograph does not shift into place.
    useLayoutEffect(level, []);

    useEffect(() => {
        const trackEl = track.current;
        const pinEl = pin.current;

        if (!trackEl || !pinEl) {
            return;
        }

        const small = window.matchMedia('(max-width: 760px)').matches;
        const size = small ? REEL.small : REEL.large;
        const films: Record<string, Film> = {};

        for (const key of ['a', 'b'] as const) {
            films[key] = {
                count: small ? REEL.smallCount[key] : REEL[key],
                loaded: 0,
                images: [],
                canvas: canvases.current[key],
                share: 0,
                drawn: '',
            };
        }

        let raf = 0;
        let target = 0;
        let current = 0;
        let last = 0;
        let shownStage = 0;
        let fetching = false;
        let gone = false;
        let away = false;

        const nearest = (film: Film, n: number) => {
            for (let d = 0; d < film.count; d++) {
                if (film.images[n - d]) {
                    return film.images[n - d];
                }

                if (film.images[n + d]) {
                    return film.images[n + d];
                }
            }

            return undefined;
        };

        /**
         * Draws a film where it has got to. While the picture is moving a
         * frame melts into the next; at rest it is one whole frame, so no
         * ghost of its neighbour shows.
         */
        const draw = (film: Film, moving = false) => {
            const { canvas } = film;
            const at = film.share * (film.count - 1);
            const n = moving ? Math.floor(at) : Math.round(at);
            const mix = moving ? Math.round((at - n) * 6) / 6 : 0;
            const first = nearest(film, n);

            if (!canvas || !first) {
                return;
            }

            const key = `${n}:${mix}:${film.loaded}`;

            if (key === film.drawn) {
                return;
            }

            if (canvas.width !== first.naturalWidth) {
                canvas.width = first.naturalWidth;
                canvas.height = first.naturalHeight;
            }

            const ctx = canvas.getContext('2d');

            if (!ctx) {
                return;
            }

            const second = mix > 0 ? film.images[n + 1] : undefined;

            ctx.globalAlpha = 1;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(first, 0, 0);

            if (second && second !== first) {
                ctx.globalAlpha = mix;
                ctx.drawImage(second, 0, 0);
            }

            film.drawn = key;
        };

        /** Fetches the film frames, a few at a time, first film first. */
        const fetchFrames = () => {
            if (fetching) {
                return;
            }

            fetching = true;

            const queue: [Film, string, number][] = [];

            for (const key of ['a', 'b']) {
                for (const n of fetchOrder(films[key].count)) {
                    queue.push([films[key], key, n]);
                }
            }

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
                    film.loaded++;
                    draw(film);
                    next();
                };
                image.onerror = next;
                image.src = `${BASE}/${key}/${size}/${String(n).padStart(3, '0')}.webp`;
            };

            for (let i = 0; i < 6; i++) {
                next();
            }
        };

        const paint = (p: number, moving = false) => {
            level();

            // The place behind: each photograph dissolves in over the one
            // before it, across the same stretch in which the cranes
            // change, and is taken away once the next one covers it.
            backs.current.forEach((back, k) => {
                if (!back) {
                    return;
                }

                const from = k === 0 ? 0 : CUTS[k - 1] - HALF;
                const to = k === CUTS.length ? 1 : CUTS[k] + HALF;
                const show = k === 0 ? 1 : soft(clamp((p - from) / (2 * HALF)));
                const covered = k < CUTS.length && p >= to;

                back.style.setProperty('--o', show.toFixed(4));
                back.style.setProperty(
                    '--t',
                    clamp((p - from) / (to - from)).toFixed(4),
                );
                back.style.visibility =
                    show > 0.001 && !covered ? 'visible' : 'hidden';
            });

            layers.current.forEach((layer, k) => {
                if (!layer) {
                    return;
                }

                // Each shot fades out up to its cut; the next fades in after it.
                const enter =
                    k === 0 ? 1 : soft(clamp((p - CUTS[k - 1]) / HALF));
                const leave =
                    k === CUTS.length
                        ? 0
                        : soft(clamp((p - (CUTS[k] - HALF)) / HALF));
                const show = enter * (1 - leave);

                // How far through its own part of the scroll the shot is.
                const from = k === 0 ? 0 : CUTS[k - 1];
                const to = k === CUTS.length ? 1 : CUTS[k];
                const share = clamp((p - from) / (to - from));

                layer.style.setProperty('--o', show.toFixed(4));
                layer.style.setProperty('--t', share.toFixed(4));
                layer.style.visibility = show > 0.001 ? 'visible' : 'hidden';

                const film = SHOTS[k].film;

                if (film) {
                    films[film].share = share;

                    if (show > 0.001) {
                        draw(films[film], moving);
                    }
                }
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
            const pinned =
                span > 40 && getComputedStyle(pinEl).position === 'sticky';
            const past = -trackEl.getBoundingClientRect().top;

            target = pinned ? clamp(past / span) : 0;

            // While the picture is held the menu lies straight on it. Only
            // when it starts to scroll away does the menu get its strip of
            // sky (--hr-away, read by the stylesheet), for the words and
            // cranes to pass under.
            const leaving = past > (pinned ? span + 1 : 8);

            if (leaving !== away) {
                away = leaving;
                document.documentElement.style.setProperty(
                    '--hr-away',
                    away ? '1' : '0',
                );
            }

            if (pinned) {
                fetchFrames();
            }
        };

        // The picture follows the scroll a little behind it, so it glides
        // to rest like film and never jumps from frame to frame.
        const tick = (time: number) => {
            const dt = Math.min(0.05, (time - last) / 1000);

            last = time;
            current += (target - current) * (1 - Math.exp(-dt * 7));

            if (Math.abs(target - current) < 0.0003) {
                current = target;
            }

            paint(current, Math.abs(target - current) > 0.004);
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
            document.documentElement.style.removeProperty('--hr-away');
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', kick);
            window.removeEventListener('resize', kick);
        };
    }, []);

    const order = (i: number) => ({ '--i': i }) as CSSProperties;

    return (
        <section
            id="top"
            className="s-hr s-on-dark"
            data-stage={stage}
            data-clear-header=""
        >
            <div ref={track} className="s-hr-track">
                <div ref={pin} className="s-hr-pin">
                    {/* The backdrop: a slate sky, and coming up out of it
                        the place behind each shot. */}
                    <div className="s-hr-scene" aria-hidden="true" />
                    <div className="s-hr-backs" aria-hidden="true">
                        {BACKS.map((back, k) => (
                            <div
                                key={back.name}
                                ref={(el) => {
                                    backs.current[k] = el;
                                }}
                                className={cn(
                                    's-hr-back',
                                    k === 0 && 'is-first',
                                )}
                                style={{ '--fx': back.focus } as CSSProperties}
                            >
                                <img
                                    src={`${BASE}/${back.name}-1280.webp`}
                                    srcSet={`${BASE}/${back.name}-1280.webp 1280w, ${BASE}/${back.name}-2400.webp 2400w`}
                                    sizes="(min-width: 900px) 118vw, 250vw"
                                    alt=""
                                    decoding="async"
                                    fetchPriority={k === 0 ? 'high' : 'low'}
                                />
                            </div>
                        ))}
                    </div>
                    <span className="s-hr-veil" aria-hidden="true" />

                    {/* The cranes, with the light and the ground behind
                        and under them. */}
                    <div className="s-hr-stage">
                        <div ref={box} className="s-hr-box">
                            <span className="s-hr-glow" aria-hidden="true" />
                            <span className="s-hr-ground" aria-hidden="true" />
                            <span className="s-hr-floor" aria-hidden="true" />

                            {SHOTS.map((shot, k) => {
                                const film = shot.film;

                                return (
                                    <div
                                        key={shot.still ?? shot.film}
                                        ref={(el) => {
                                            layers.current[k] = el;
                                        }}
                                        className={cn(
                                            's-hr-layer',
                                            k === 0 && 'is-first',
                                        )}
                                    >
                                        {film ? (
                                            <canvas
                                                ref={(el) => {
                                                    canvases.current[film] = el;
                                                }}
                                                role="img"
                                                aria-label={copy.stages[k].tag}
                                            />
                                        ) : (
                                            <img
                                                src={`${BASE}/${shot.still}-1000.webp`}
                                                srcSet={`${BASE}/${shot.still}-1000.webp 1000w, ${BASE}/${shot.still}-2200.webp 2200w`}
                                                sizes="(min-width: 900px) 56vw, 108vw"
                                                alt={copy.stages[k].tag}
                                                decoding="async"
                                                fetchPriority={
                                                    k === 0 ? 'high' : 'low'
                                                }
                                            />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <span className="s-hr-grain" aria-hidden="true" />

                    {/* The words for each shot. */}
                    <div className="s-wrap s-hr-inner">
                        <div className="s-hr-copies">
                            {copy.stages.map((item, k) => {
                                const first = k === 0;
                                const lines = first
                                    ? t.hero.lines
                                    : (item.lines ?? []);
                                const Title = first ? 'h1' : 'h2';
                                // The label's two halves ("what · where")
                                // are set as two lines of their own.
                                const [lead, tail] = (
                                    first ? t.hero.label : item.name
                                ).split(' · ');
                                // Where the second link of each shot goes.
                                const more =
                                    k === 1
                                        ? { href: '#process', label: item.link }
                                        : k === 2
                                          ? { href: '#lifts', label: item.link }
                                          : {
                                                href: '#fleet',
                                                label: t.hero.secondary,
                                            };

                                return (
                                    <div
                                        key={item.name}
                                        className={cn(
                                            's-hr-copy',
                                            k === stage && 'is-on',
                                            k < stage && 'is-past',
                                        )}
                                        inert={k !== stage}
                                    >
                                        <p
                                            className="s-eyebrow s-hr-fade"
                                            style={order(0)}
                                        >
                                            <span className="s-hr-label">
                                                <span>{lead}</span>
                                                {tail && (
                                                    <>
                                                        <span className="sr-only">
                                                            {' · '}
                                                        </span>
                                                        <span className="s-hr-label-tail">
                                                            {tail}
                                                        </span>
                                                    </>
                                                )}
                                            </span>
                                        </p>
                                        <Title className="s-display s-hr-title">
                                            {lines.map((line, i) => (
                                                <span
                                                    key={line}
                                                    className="s-hr-line"
                                                >
                                                    <span style={order(i)}>
                                                        {renderAccent(line)}
                                                    </span>
                                                </span>
                                            ))}
                                        </Title>
                                        <span
                                            className="s-hr-rule"
                                            aria-hidden="true"
                                        />
                                        <p
                                            className="s-hr-lede s-hr-fade"
                                            style={order(3)}
                                        >
                                            {first ? t.hero.body : item.body}
                                        </p>
                                        <div
                                            className="s-hr-actions s-hr-fade"
                                            style={order(4)}
                                        >
                                            <ButtonLink
                                                href={href('/quote')}
                                                size="lg"
                                            >
                                                {t.hero.primary}
                                            </ButtonLink>
                                            <a
                                                href={more.href}
                                                className="s-hr-more"
                                            >
                                                <span className="s-hr-more-text">
                                                    {more.label}
                                                </span>
                                                <span
                                                    className="s-hr-more-ring"
                                                    aria-hidden="true"
                                                >
                                                    <ButtonArrow />
                                                </span>
                                            </a>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
