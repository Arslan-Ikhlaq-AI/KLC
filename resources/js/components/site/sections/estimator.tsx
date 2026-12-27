import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ButtonLink, headingText } from '@/components/site/primitives';
import { CraneStage } from '@/site/crane-stage';
import type { Lift } from '@/site/crane-stage';
import { findFleetItem } from '@/site/content/fleet';
import { useLocale } from '@/site/i18n';

const CLASSES = [25, 50, 70, 100, 130, 160, 220, 300, 400, 500, 750];

/**
 * A deliberately simple rule of thumb, not a load chart: rated capacity is
 * quoted close to the crane, so the class needed grows with load moment
 * (load × radius) and with boom length. Results are labelled indicative.
 */
function estimate(
    load: number,
    height: number,
    radius: number,
    rough: boolean,
) {
    const boom = Math.hypot(height + 3, radius);
    const needed = Math.max(
        load * 1.25,
        ((load * radius) / 3) * 1.25 * (1 + boom / 120),
    );
    const capacity = CLASSES.find((size) => size >= needed) ?? null;

    let slug: string | null = null;

    if (capacity !== null) {
        if (capacity > 300 || boom > 70) {
            slug = 'crawler-cranes';
        } else if (rough && capacity <= 130) {
            slug = 'rough-terrain-cranes';
        } else {
            slug = 'mobile-cranes';
        }
    }

    return { boom, capacity, slug };
}

/** The sliders, in the order a lift is described. */
const MEASURES = [
    { key: 'load', unit: 'tonnes', min: 1, max: 200 },
    { key: 'height', unit: 'metres', min: 3, max: 100 },
    { key: 'radius', unit: 'metres', min: 3, max: 60 },
] as const;

/**
 * The lift estimator: set the weight, the height and the distance, watch
 * the crane take that shape, and ask for the quote. The crane is drawn by
 * site/crane-stage.ts; the answer and the button are in one bar under it.
 */
export function Estimator() {
    const { t, href, locale } = useLocale();
    const copy = t.estimator;
    const [lift, setLift] = useState<Lift>({
        load: 12,
        height: 24,
        radius: 14,
    });
    const [rough, setRough] = useState(false);
    const canvas = useRef<HTMLCanvasElement>(null);
    const stage = useRef<CraneStage>(null);
    const first = useRef(lift);

    const result = estimate(lift.load, lift.height, lift.radius, rough);
    const crane = result.slug ? findFleetItem(result.slug) : undefined;
    const quoteHref = `${href('/quote')}?${new URLSearchParams({
        ...(result.slug ? { equipment: result.slug } : {}),
        load: String(lift.load),
    }).toString()}`;

    useEffect(() => {
        const el = canvas.current;

        if (!el) {
            return;
        }

        const made = new CraneStage(
            el,
            first.current,
            window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        );

        stage.current = made;

        const near = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    near.disconnect();
                    void made.load();
                }
            },
            { rootMargin: '80% 0px' },
        );
        const view = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio >= 0.25) {
                    made.start();
                } else if (!entry.isIntersecting) {
                    made.stop();
                }
            },
            { threshold: [0, 0.25] },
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
        if (stage.current) {
            stage.current.units = { tonnes: copy.tonnes, metres: copy.metres };
            stage.current.set(lift);
        }
    }, [lift, copy]);

    const mark = (key: keyof Lift | null) => {
        if (stage.current) {
            stage.current.active = key;
        }
    };

    return (
        <section
            id="estimator"
            className="s-es"
            aria-labelledby="estimator-title"
        >
            <div className="s-wrap">
                <div className="s-es-grid">
                    <div className="s-es-side">
                        <header data-reveal>
                            <p className="s-eyebrow">{copy.label}</p>
                            <h2
                                id="estimator-title"
                                className="s-display s-h2 s-es-title"
                            >
                                {headingText(copy.lines)}
                            </h2>
                            <p className="s-es-intro">{copy.intro}</p>
                        </header>

                        <div className="s-es-form">
                            {MEASURES.map(({ key, unit, min, max }) => (
                                <label key={key} className="s-es-slider">
                                    <span>{copy[key]}</span>
                                    <bdi className="s-num">
                                        {lift[key]}
                                        <small>{copy[unit]}</small>
                                    </bdi>
                                    <input
                                        type="range"
                                        min={min}
                                        max={max}
                                        value={lift[key]}
                                        style={
                                            {
                                                '--p':
                                                    (lift[key] - min) /
                                                    (max - min),
                                            } as CSSProperties
                                        }
                                        onChange={(event) =>
                                            setLift({
                                                ...lift,
                                                [key]: Number(
                                                    event.target.value,
                                                ),
                                            })
                                        }
                                        onFocus={() => mark(key)}
                                        onBlur={() => mark(null)}
                                    />
                                </label>
                            ))}

                            <fieldset className="s-es-ground">
                                <legend className="sr-only">
                                    {copy.ground}
                                </legend>
                                <span aria-hidden="true">{copy.ground}</span>
                                <div className="s-seg">
                                    {[
                                        { value: false, label: copy.paved },
                                        { value: true, label: copy.rough },
                                    ].map((option) => (
                                        <button
                                            key={option.label}
                                            type="button"
                                            aria-pressed={
                                                rough === option.value
                                            }
                                            onClick={() =>
                                                setRough(option.value)
                                            }
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                            </fieldset>
                        </div>
                    </div>

                    <canvas
                        ref={canvas}
                        className="s-es-stage"
                        role="img"
                        aria-label={`${lift.load} ${copy.tonnes} · ${lift.height} ${copy.metres} · ${lift.radius} ${copy.metres}`}
                    />
                </div>

                <div className="s-es-answer">
                    <div aria-live="polite">
                        <p className="s-es-label">{copy.suggested}</p>
                        <p className="s-es-crane">
                            <bdi className="s-num">
                                {result.capacity ?? '750+'}
                                <small>{copy.tonnes}</small>
                            </bdi>
                            <span>
                                {crane ? crane.name[locale] : copy.beyond}
                            </span>
                        </p>
                    </div>
                    <ButtonLink href={quoteHref} variant="dark" size="lg">
                        {copy.cta}
                    </ButtonLink>
                </div>
                <p className="s-es-note">{copy.note}</p>
            </div>
        </section>
    );
}
