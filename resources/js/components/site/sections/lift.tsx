import { Link } from '@inertiajs/react';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ButtonLink, Lines, Picture } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';
import { LiftStage, LOADS } from '@/site/lift-stage';

/** How long each load is shown, in milliseconds. */
const DWELL = 7600;

/**
 * What the cranes lift, on one screen. A hook on wire rope brings down
 * five loads one after another, from a chiller to a reactor, and each
 * swings and turns as it hangs (site/lift-stage.ts). The words beside it
 * name the load, its weight and the crane it takes.
 *
 * It moves through the loads by itself while it is on screen, waits while
 * the mouse or the keyboard is on the row of loads, and stops for good
 * once a load is chosen. With reduced motion nothing plays: the loads
 * stand still and are chosen from the row.
 */
export function Lifts() {
    const { t, href } = useLocale();
    const copy = t.lifts;
    const [index, setIndex] = useState(0);
    const [tour, setTour] = useState(false);
    const [held, setHeld] = useState(false);
    const [seen, setSeen] = useState(false);
    const canvas = useRef<HTMLCanvasElement>(null);
    const figure = useRef<HTMLSpanElement>(null);
    const stage = useRef<LiftStage>(null);
    const pointer = useRef(0);

    useEffect(() => {
        const el = canvas.current;

        if (!el) {
            return;
        }

        const still = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const made = new LiftStage(el, still);

        stage.current = made;
        made.onWeight = (tonnes) => {
            if (figure.current) {
                figure.current.textContent = String(tonnes);
            }
        };
        setTour(!still);

        // The pictures are fetched a screen ahead of the section...
        const near = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    near.disconnect();
                    void made.load(0).then(() => made.load(1));
                }
            },
            { rootMargin: '100% 0px' },
        );
        // ...and it only runs while some of it can be seen.
        const view = new IntersectionObserver(
            ([entry]) => {
                setSeen(entry.intersectionRatio >= 0.35);

                if (entry.intersectionRatio >= 0.2) {
                    made.start();
                } else if (!entry.isIntersecting) {
                    made.stop();
                }
            },
            { threshold: [0, 0.2, 0.35] },
        );
        const size = new ResizeObserver(() => made.resize());

        near.observe(el);
        view.observe(el);
        size.observe(el);

        return () => {
            near.disconnect();
            view.disconnect();
            size.disconnect();
            made.stop();
        };
    }, []);

    useEffect(() => {
        const made = stage.current;

        made?.show(index);

        if (index > 0) {
            void made?.load((index + 1) % LOADS.length);
        }
    }, [index]);

    const running = tour && seen && !held;

    const choose = (next: number) => {
        setTour(false);
        setIndex(next);
    };

    return (
        <section id="lifts" className="s-lf" aria-labelledby="lifts-title">
            <div className="s-lf-back" aria-hidden="true">
                <Picture
                    src="img/dubai-skyline"
                    sizes={[960, 1920]}
                    display="100vw"
                />
            </div>

            <div className="s-wrap s-lf-grid">
                <header className="s-lf-head" data-reveal>
                    <p className="s-eyebrow">{copy.label}</p>
                    <h2 id="lifts-title" className="s-display s-h2 s-lf-title">
                        <Lines lines={copy.lines} />
                    </h2>
                </header>

                <canvas
                    ref={canvas}
                    className="s-lf-stage"
                    role="img"
                    aria-label={copy.classes[index].example}
                    onPointerEnter={(event) => {
                        pointer.current = event.clientX;
                    }}
                    onPointerMove={(event) => {
                        stage.current?.push(
                            (event.clientX - pointer.current) * 0.35,
                        );
                        pointer.current = event.clientX;
                    }}
                />

                <div className="s-lf-words">
                    <p className="s-lf-weight s-num" aria-hidden="true">
                        <bdi>
                            <span ref={figure}>{LOADS[0].load}</span>
                            <small>{copy.unit}</small>
                        </bdi>
                    </p>

                    <div className="s-lf-panels">
                        {copy.classes.map((item, at) => (
                            <div
                                key={item.example}
                                id={`lift-panel-${LOADS[at].id}`}
                                className={cn(
                                    's-lf-panel',
                                    at === index && 'is-on',
                                )}
                                inert={at !== index}
                            >
                                <h3>{item.example}</h3>
                                <p>{item.where}</p>
                                <p className="s-lf-crane">
                                    {copy.crane.replace(
                                        '{n}',
                                        LOADS[at].crane.toLocaleString('en'),
                                    )}
                                </p>
                            </div>
                        ))}
                    </div>

                    <ButtonLink
                        href={`${href('/quote')}?equipment=mobile-cranes&size=${LOADS[index].crane}`}
                        variant="dark"
                    >
                        {copy.cta.replace(
                            '{n}',
                            LOADS[index].crane.toLocaleString('en'),
                        )}
                    </ButtonLink>
                </div>

                <div className="s-lf-foot">
                    <div
                        className="s-lf-rail"
                        role="group"
                        aria-label={copy.label}
                        data-tour={tour ? (running ? 'run' : 'held') : 'off'}
                        style={{ '--dwell': `${DWELL}ms` } as CSSProperties}
                        onPointerEnter={(event) => {
                            if (event.pointerType === 'mouse') {
                                setHeld(true);
                            }
                        }}
                        onPointerLeave={() => setHeld(false)}
                        onFocus={(event) => {
                            if (event.target.matches(':focus-visible')) {
                                setHeld(true);
                            }
                        }}
                        onBlur={() => setHeld(false)}
                    >
                        {copy.classes.map((item, at) => (
                            <button
                                key={item.example}
                                type="button"
                                className="s-lf-tab"
                                aria-pressed={at === index}
                                onClick={() => choose(at)}
                            >
                                <i aria-hidden="true">
                                    {at === index && (
                                        <b
                                            onAnimationEnd={() =>
                                                setIndex(
                                                    (at + 1) % LOADS.length,
                                                )
                                            }
                                        />
                                    )}
                                </i>
                                <bdi>
                                    {LOADS[at].load} {copy.unit}
                                </bdi>
                                <span>{item.example}</span>
                            </button>
                        ))}
                    </div>

                    <p className="s-lf-note">
                        <button
                            type="button"
                            className="s-lf-play"
                            aria-label={tour ? copy.pause : copy.play}
                            onClick={() => setTour(!tour)}
                        >
                            {tour ? (
                                <Pause aria-hidden="true" />
                            ) : (
                                <Play aria-hidden="true" />
                            )}
                        </button>
                        <span>{copy.note}</span>
                        <Link href="#estimator" className="s-arrow-link">
                            {copy.noteLink}
                            <ArrowRight className="s-flip" aria-hidden="true" />
                        </Link>
                    </p>
                </div>
            </div>
        </section>
    );
}
