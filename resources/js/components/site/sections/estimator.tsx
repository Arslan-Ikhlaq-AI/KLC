import { useState } from 'react';
import { ButtonLink, headingText, Picture } from '@/components/site/primitives';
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

function Slider({
    label,
    unit,
    value,
    min,
    max,
    onChange,
}: {
    label: string;
    unit: string;
    value: number;
    min: number;
    max: number;
    onChange: (value: number) => void;
}) {
    return (
        <label className="s-slider">
            <span className="s-slider-top">
                {label}
                <bdi className="s-num text-[1.3rem]">
                    {value}
                    <span className="ms-1 text-[0.68em] text-brand-deep">
                        {unit}
                    </span>
                </bdi>
            </span>
            <input
                type="range"
                className="s-range"
                min={min}
                max={max}
                value={value}
                onChange={(event) => onChange(Number(event.target.value))}
            />
        </label>
    );
}

/** Side-on sketch of the lift that redraws as the sliders move. */
function Diagram({
    load,
    height,
    radius,
}: {
    load: number;
    height: number;
    radius: number;
}) {
    const ground = 250;
    const pivotX = 64;
    const scale = Math.min(300 / (radius + 6), 205 / (height + 8));
    const tipX = pivotX + radius * scale;
    const tipY = ground - 12 - (height + 3) * scale;
    const hookY = ground - 12 - height * scale;
    const box = 10 + Math.sqrt(load) * 2.1;

    return (
        <svg
            viewBox="0 0 400 280"
            className="w-full text-ink"
            role="img"
            aria-label={`${load} t · ${height} m · ${radius} m`}
            style={{ direction: 'ltr' }}
        >
            <line
                x1="0"
                y1={ground}
                x2="400"
                y2={ground}
                stroke="currentColor"
                strokeOpacity="0.35"
            />
            <rect
                x={pivotX - 34}
                y={ground - 16}
                width="62"
                height="10"
                rx="3"
                fill="currentColor"
            />
            <circle
                cx={pivotX - 22}
                cy={ground - 5}
                r="5"
                fill="currentColor"
            />
            <circle
                cx={pivotX + 16}
                cy={ground - 5}
                r="5"
                fill="currentColor"
            />
            <line
                x1={pivotX}
                y1={ground - 16}
                x2={tipX}
                y2={tipY}
                stroke="var(--color-brand)"
                strokeWidth="5"
                strokeLinecap="round"
            />
            <line
                x1={tipX}
                y1={tipY}
                x2={tipX}
                y2={hookY - box}
                stroke="currentColor"
                strokeOpacity="0.7"
            />
            <rect
                x={tipX - box / 2}
                y={hookY - box}
                width={box}
                height={box}
                rx="2"
                fill="currentColor"
                fillOpacity="0.12"
                stroke="currentColor"
                strokeWidth="1.5"
            />
            <line
                x1={pivotX}
                y1={ground + 14}
                x2={tipX}
                y2={ground + 14}
                className="stroke-coal/40"
                strokeDasharray="3 3"
            />
            <text
                x={(pivotX + tipX) / 2}
                y={ground + 27}
                textAnchor="middle"
                className="fill-dim text-[10px]"
            >
                {radius} m
            </text>
            <line
                x1={tipX + box / 2 + 10}
                y1={ground}
                x2={tipX + box / 2 + 10}
                y2={hookY}
                className="stroke-coal/40"
                strokeDasharray="3 3"
            />
            <text
                x={Math.min(tipX + box / 2 + 16, 360)}
                y={(ground + hookY) / 2}
                className="fill-dim text-[10px]"
            >
                {height} m
            </text>
        </svg>
    );
}

/**
 * The lift estimator. The sliders and the load are on the left; the
 * answer sits on a white card over a photograph on the right.
 */
export function Estimator() {
    const { t, href, locale } = useLocale();
    const [load, setLoad] = useState(12);
    const [height, setHeight] = useState(24);
    const [radius, setRadius] = useState(14);
    const [rough, setRough] = useState(false);

    const result = estimate(load, height, radius, rough);
    const crane = result.slug ? findFleetItem(result.slug) : undefined;
    const quoteHref = `${href('/quote')}?${new URLSearchParams({
        ...(result.slug ? { equipment: result.slug } : {}),
        load: String(load),
    }).toString()}`;

    return (
        <section id="estimator" className="s-split">
            <div className="s-split-media" aria-hidden="true">
                <Picture
                    src="img/mobile-lift"
                    sizes={[960, 1920]}
                    display="54vw"
                />
            </div>

            <div className="s-wrap s-split-grid">
                <div data-reveal>
                    <p className="s-eyebrow">{t.estimator.label}</p>
                    <h2 className="s-display s-h2 mt-4">
                        {headingText(t.estimator.lines)}
                    </h2>

                    <p className="s-save mt-7">
                        <span>{t.estimator.load}</span>
                        <b className="s-num">
                            <bdi>
                                {load}
                                <small>{t.estimator.tonnes}</small>
                            </bdi>
                        </b>
                    </p>
                    <p className="mt-5 max-w-[52ch] text-[1.06rem] text-graphite">
                        {t.estimator.intro}
                    </p>

                    <div className="mt-6 max-w-[34rem]">
                        <Slider
                            label={t.estimator.load}
                            unit={t.estimator.tonnes}
                            value={load}
                            min={1}
                            max={200}
                            onChange={setLoad}
                        />
                        <Slider
                            label={t.estimator.height}
                            unit={t.estimator.metres}
                            value={height}
                            min={3}
                            max={100}
                            onChange={setHeight}
                        />
                        <Slider
                            label={t.estimator.radius}
                            unit={t.estimator.metres}
                            value={radius}
                            min={3}
                            max={60}
                            onChange={setRadius}
                        />

                        <fieldset className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <legend className="sr-only">
                                {t.estimator.ground}
                            </legend>
                            <span
                                className="font-medium text-ink"
                                aria-hidden="true"
                            >
                                {t.estimator.ground}
                            </span>
                            <div className="s-seg">
                                {[
                                    { value: false, label: t.estimator.paved },
                                    { value: true, label: t.estimator.rough },
                                ].map((option) => (
                                    <button
                                        key={option.label}
                                        type="button"
                                        aria-pressed={rough === option.value}
                                        onClick={() => setRough(option.value)}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                    </div>
                </div>

                <div className="s-result" data-reveal>
                    <Diagram load={load} height={height} radius={radius} />

                    <div
                        className="mt-4 border-t border-line pt-5"
                        aria-live="polite"
                    >
                        <p className="s-eyebrow s-eyebrow-bare">
                            {t.estimator.suggested}
                        </p>
                        <p className="s-display mt-2 text-[clamp(1.7rem,2.6vw,2.3rem)]">
                            {crane ? crane.name[locale] : '—'}
                        </p>
                        {!crane && (
                            <p className="s-muted mt-2 text-sm">
                                {t.estimator.beyond}
                            </p>
                        )}
                        <dl className="mt-5 grid grid-cols-2 gap-4">
                            {[
                                {
                                    label: t.estimator.capacityClass,
                                    value: result.capacity ?? '750+',
                                    unit: t.estimator.tonnes,
                                },
                                {
                                    label: t.estimator.boom,
                                    value: Math.ceil(result.boom),
                                    unit: t.estimator.metres,
                                },
                            ].map((row) => (
                                <div
                                    key={row.label}
                                    className="flex flex-col rounded-xl bg-mist px-4 py-3"
                                >
                                    <dt className="s-muted order-2 mt-1 text-[0.82rem] leading-snug">
                                        {row.label}
                                    </dt>
                                    <dd className="s-num text-[1.75rem] leading-none text-ink">
                                        <bdi>
                                            {row.value}
                                            <span className="ms-1 text-[0.55em] text-brand-deep">
                                                {row.unit}
                                            </span>
                                        </bdi>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>

                    <ButtonLink
                        href={quoteHref}
                        variant="dark"
                        size="lg"
                        className="mt-6 w-full"
                    >
                        {t.estimator.cta}
                    </ButtonLink>
                    <p className="s-muted mt-4 text-[0.82rem] leading-snug">
                        {t.estimator.note}
                    </p>
                </div>
            </div>
        </section>
    );
}
