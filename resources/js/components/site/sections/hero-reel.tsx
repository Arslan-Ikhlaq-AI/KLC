import { Link } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
    ButtonArrow,
    ButtonLink,
    renderAccent,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';

const BASE = '/media/hero-reel';

/**
 * The pinned scroll is one film of five shots. These are the four cuts
 * from one shot to the next, as shares of the scroll, and the length of
 * each half of a cut: a shot fades out up to the cut and the next fades
 * in after it, so two machines are never seen through one another.
 */
const CUTS = [0.16, 0.39, 0.6, 0.81];
const HALF = 0.032;

/**
 * The shots, in order, each one sharp still picture: an excavator and a
 * crane, then one shot for each kind KLC rents out: cranes, earthmoving,
 * handling and access, transport. The `wide` ones are drawn larger: their
 * sheet runs out to the edge of the screen (made by pair.py in
 * storage/app/machines/tools). `drive` is a crane that rolls into its
 * place with the scroll. The words of each are in copy.ts (heroReel), in
 * the same order.
 */
const SHOTS = [
    { still: 'pair', wide: true, drive: false },
    { still: 'lift', wide: true, drive: true },
    { still: 'earth', wide: true, drive: false },
    { still: 'yard', wide: true, drive: false },
    { still: 'tip', wide: false, drive: false },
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
    { name: 'back-6', focus: 0.72 }, // a wide road through Downtown Dubai
    { name: 'back-2', focus: 0.45 }, // sunrise over the desert
    { name: 'back-5', focus: 0.62 }, // a paved yard before Downtown Dubai
    { name: 'back-4', focus: 0.56 }, // a highway through the dunes
];

/** How far down the cranes' sheet their ground line lies. */
const GROUND_LINE = 0.74;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const soft = (t: number) => t * t * (3 - 2 * t);

/**
 * The opening of the home page as a film the scroll plays: a full-screen
 * picture, the menu clear over it, real machines on the right and their
 * words on the left. Behind each is a photograph of the Emirates, toned
 * to the theme's slate and coming up out of it.
 *
 * At the top of the page it rests on its first frame: an excavator
 * and a crane side by side, large and close. Scrolling plays it
 * while the picture stays on screen, through one shot for each kind of
 * machine: the largest crane rolling into place, a wheel loader with a
 * road roller, a forklift with a telehandler, a tipper with a water tanker. Scrolling
 * back up never plays it backwards: the first shot is simply there again,
 * and the film starts over from it. The place behind dissolves with each cut and moves
 * a little all the while, as a camera would. Nothing sits along its foot.
 * When the film is over the picture scrolls away with the page like any
 * other section, and only when all of it has gone does the menu turn to
 * its paper bar.
 *
 * It is not a video file: the machines are pictures
 * cut out of their backgrounds (makers' names taken off), over the
 * photographs. Where the picture cannot be pinned (reduced motion, very
 * short screens) only the first shot, its place and its text are shown.
 */
export function HeroReel() {
    const { t, href } = useLocale();
    const stages = t.heroReel;
    const [stage, setStage] = useState(0);
    const track = useRef<HTMLDivElement>(null);
    const pin = useRef<HTMLDivElement>(null);
    const box = useRef<HTMLDivElement>(null);
    const layers = useRef<(HTMLDivElement | null)[]>([]);
    const backs = useRef<(HTMLDivElement | null)[]>([]);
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

        let raf = 0;
        let target = 0;
        let current = 0;
        let last = 0;
        let shownStage = 0;
        let away = false;
        let pinned = false;
        let past = 0;
        let span = 0;
        // Resting on the first shot, wherever the scroll is.
        let rewound = false;

        const paint = (p: number) => {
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
            });

            pinEl.style.setProperty('--p', p.toFixed(4));

            const now = CUTS.filter((cut) => p >= cut).length;

            if (now !== shownStage) {
                shownStage = now;
                setStage(now);
            }
        };

        const measure = () => {
            span = trackEl.offsetHeight - pinEl.offsetHeight;
            pinned = span > 40 && getComputedStyle(pinEl).position === 'sticky';
            past = -trackEl.getBoundingClientRect().top;

            target = pinned && !rewound ? clamp(past / span) : 0;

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

        /** Shows this moment of the film at once, with no frames between. */
        const cutTo = (p: number) => {
            cancelAnimationFrame(raf);
            raf = 0;
            target = p;
            current = p;
            paint(p);
        };

        // Back to the first shot in one short dissolve: the shot on screen
        // fades straight into the first, and none of those between is seen.
        const rewind = () => {
            const seen = (el: HTMLElement | null) =>
                el && el.style.visibility === 'visible'
                    ? Number(el.style.getPropertyValue('--o'))
                    : 0;
            const inView = past < trackEl.offsetHeight;
            const oldBacks = backs.current.map(seen);
            const oldLayers = layers.current.map(seen);

            rewound = true;
            cutTo(0);

            if (!inView) {
                return;
            }

            const fade = (
                el: HTMLElement | null,
                from: number,
                duration: number,
            ) =>
                el?.animate(
                    [
                        { opacity: from, visibility: 'visible' },
                        { opacity: 0, visibility: 'visible' },
                    ],
                    { duration, easing: 'ease-out' },
                );

            oldBacks.forEach((o, k) => {
                if (k > 0 && o > 0) {
                    fade(backs.current[k], o, 360);
                }
            });
            oldLayers.forEach((o, k) => {
                if (k > 0 && o > 0) {
                    fade(layers.current[k], o, 160);
                }
            });

            if (oldLayers[0] < 0.5) {
                layers.current[0]?.animate([{ opacity: 0 }, { opacity: 1 }], {
                    duration: 240,
                    delay: 140,
                    fill: 'backwards',
                    easing: 'ease-out',
                });
            }
        };

        // Which way the visitor last pushed the page (wheel, finger or key):
        // -1 up, 1 down, 0 not known, as when the scroll bar is dragged. It
        // holds for as long as the page keeps moving from that push.
        let heading = 0;
        let pushed = 0;
        let moved = 0;
        let before = window.scrollY;
        let finger = 0;

        const push = (up: boolean) => {
            heading = up ? -1 : 1;
            pushed = performance.now();
        };
        const onWheel = (event: WheelEvent) => {
            if (event.deltaY !== 0) {
                push(event.deltaY < 0);
            }
        };
        const onTouch = (event: TouchEvent) => {
            const y = event.touches[0]?.clientY ?? 0;

            if (event.type === 'touchstart') {
                heading = 0;
                finger = y;
            } else if (Math.abs(y - finger) > 6) {
                push(y > finger);
                finger = y;
            }
        };
        const onKey = (event: KeyboardEvent) => {
            if (['ArrowUp', 'PageUp', 'Home'].includes(event.key)) {
                push(true);
            } else if (['ArrowDown', 'PageDown', 'End'].includes(event.key)) {
                push(false);
            } else if (event.key === ' ') {
                push(event.shiftKey);
            }
        };

        const onScroll = () => {
            const now = performance.now();

            if (now - moved > 250 && now - pushed > 250) {
                heading = 0;
            }

            moved = now;

            const step = window.scrollY - before;

            before = window.scrollY;
            measure();

            if (pinned) {
                const inFilm = past > 0 && past <= span;

                if (past >= trackEl.offsetHeight) {
                    // Out of sight: made ready for the way back up.
                    if (!rewound) {
                        rewind();
                    }
                } else if (step < 0 && past > 0) {
                    if (!rewound) {
                        rewind();
                    }

                    // The picture is held on screen, so taking the page to
                    // the start of the film does not show; the next scroll
                    // down plays it from the beginning.
                    if (inFilm && heading < 0) {
                        window.scrollTo({
                            top: Math.max(0, window.scrollY - past),
                            behavior: 'instant',
                        });
                        before = window.scrollY;
                        measure();
                    }
                }

                if (past <= 0) {
                    rewound = false;
                } else if (rewound && inFilm && step > 0 && heading >= 0) {
                    // Down again from the middle, by the scroll bar.
                    rewound = false;
                    measure();
                    cutTo(target);
                }
            }

            kick();
        };

        measure();
        rewound = pinned && past > span;
        measure();
        current = target;
        paint(current);

        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('wheel', onWheel, { passive: true });
        window.addEventListener('touchstart', onTouch, { passive: true });
        window.addEventListener('touchmove', onTouch, { passive: true });
        window.addEventListener('keydown', onKey);
        window.addEventListener('resize', kick);

        return () => {
            document.documentElement.style.removeProperty('--hr-away');
            cancelAnimationFrame(raf);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchstart', onTouch);
            window.removeEventListener('touchmove', onTouch);
            window.removeEventListener('keydown', onKey);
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
                                const [small, large] = shot.wide
                                    ? [1200, 2600]
                                    : [1000, 2200];

                                return (
                                    <div
                                        key={shot.still}
                                        ref={(el) => {
                                            layers.current[k] = el;
                                        }}
                                        className={cn(
                                            's-hr-layer',
                                            k === 0 && 'is-first',
                                            shot.wide && 'is-wide',
                                            shot.drive && 'is-driven',
                                        )}
                                    >
                                        <img
                                            src={`${BASE}/${shot.still}-${small}.webp`}
                                            srcSet={`${BASE}/${shot.still}-${small}.webp ${small}w, ${BASE}/${shot.still}-${large}.webp ${large}w`}
                                            sizes={
                                                shot.wide
                                                    ? '(min-width: 900px) 66vw, 116vw'
                                                    : '(min-width: 900px) 56vw, 108vw'
                                            }
                                            alt={stages[k].tag}
                                            decoding="async"
                                            fetchPriority={
                                                k === 0 ? 'high' : 'low'
                                            }
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <span className="s-hr-grain" aria-hidden="true" />

                    {/* The words for each shot. */}
                    <div className="s-wrap s-hr-inner">
                        <div className="s-hr-copies">
                            {stages.map((item, k) => {
                                const first = k === 0;
                                const lines = first
                                    ? t.hero.lines
                                    : (item.lines ?? []);
                                const Title = first ? 'h1' : 'h2';
                                // The label's two halves ("what · where")
                                // are set as two lines of their own.
                                const [lead, tail] = (
                                    first ? t.hero.label : (item.name ?? '')
                                ).split(' · ');
                                // The second link of each shot: to a
                                // section further down, or to a page.
                                const go = item.go ?? '#fleet';
                                const more = (
                                    <>
                                        <span className="s-hr-more-text">
                                            {item.link ?? t.hero.secondary}
                                        </span>
                                        <span
                                            className="s-hr-more-ring"
                                            aria-hidden="true"
                                        >
                                            <ButtonArrow />
                                        </span>
                                    </>
                                );

                                return (
                                    <div
                                        key={item.tag}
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
                                            {go.startsWith('#') ? (
                                                <a
                                                    href={go}
                                                    className="s-hr-more"
                                                >
                                                    {more}
                                                </a>
                                            ) : (
                                                <Link
                                                    href={href(go)}
                                                    className="s-hr-more"
                                                >
                                                    {more}
                                                </Link>
                                            )}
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
