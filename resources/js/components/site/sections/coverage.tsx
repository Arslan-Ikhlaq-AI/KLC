import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { headingText } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import type { Copy } from '@/site/content/copy';
import { useLocale } from '@/site/i18n';
import { uaeMap } from '@/site/uae-map';

type EmirateId = keyof Copy['coverage']['emirates'];
type PlaceId = keyof Copy['coverage']['places'];
type View = 'wide' | 'north';
type Point = [number, number];

/** The seven emirates, west to east, which is the order of the tour. */
const EMIRATES: EmirateId[] = [
    'abu-dhabi',
    'dubai',
    'sharjah',
    'ajman',
    'umm-al-quwain',
    'ras-al-khaimah',
    'fujairah',
];

/**
 * The map is looked at two ways: the whole country, and the north-east
 * corner, where six of the seven emirates sit within 150 km of each other
 * and would otherwise be a handful of dots.
 */
const CAMERA: Record<View, { zoom: number; x: number; y: number }> = {
    wide: { zoom: 1, x: 0, y: 0 },
    north: { zoom: 2.9, x: -1965, y: -121 },
};

const viewOf = (id: EmirateId): View => (id === 'abu-dhabi' ? 'wide' : 'north');

/** Room left around the country, so the coast is clear of the frame. */
const EDGE = 36;

/*
 * The roads, in the map's own units. They are sketched along the lines of
 * the real highways: the coast road from Ruwais through Abu Dhabi and
 * Dubai up to Ras Al Khaimah, with the roads inland to Al Ain and across
 * the mountains to Fujairah. Every road starts from Dubai.
 */
const TO_ABU_DHABI: Point[] = [
    [764.2, 207.6],
    [740, 229],
    [716, 250.4],
    [692, 281],
    [668, 315],
    [650, 349],
    [628, 377],
    [604, 390],
];
const ABU_DHABI: Point = [585.5, 372.5];
const TO_RUWAIS: Point[] = [
    [604, 390],
    [574, 420],
    [532, 449],
    [482, 467],
    [420, 471],
    [342, 461],
    [292, 453],
    [256, 448],
];
const TO_AL_AIN: Point[] = [
    [764.2, 207.6],
    [790, 262],
    [818, 330],
    [842, 388],
    [858.9, 426.6],
];
const UP_THE_COAST: Point[] = [
    [764.2, 207.6],
    [777, 191],
    [790.7, 176.5],
    [797.1, 163.6],
    [809, 146],
    [821, 128.5],
    [843, 123],
    [866, 108],
    [886, 96],
    [898.6, 79.2],
];
const TO_FUJAIRAH: Point[] = [
    [790.7, 176.5],
    [815, 181],
    [850, 186],
    [890, 188],
    [930, 196],
    [958, 210],
    [975.3, 224.3],
];

/** A smooth line through a run of points. */
function trace(points: Point[]) {
    const at = (index: number) =>
        points[Math.min(points.length - 1, Math.max(0, index))];
    const fix = (value: number) => Math.round(value * 10) / 10;
    let path = `M${points[0][0]} ${points[0][1]}`;

    for (let index = 0; index < points.length - 1; index++) {
        const [before, from, to, after] = [
            at(index - 1),
            at(index),
            at(index + 1),
            at(index + 2),
        ];

        path +=
            `C${fix(from[0] + (to[0] - before[0]) / 6)} ${fix(from[1] + (to[1] - before[1]) / 6)}` +
            ` ${fix(to[0] - (after[0] - from[0]) / 6)} ${fix(to[1] - (after[1] - from[1]) / 6)}` +
            ` ${to[0]} ${to[1]}`;
    }

    return path;
}

/** Every road, drawn faintly under the one in use. */
const ROADS = [
    trace([...TO_ABU_DHABI, ABU_DHABI]),
    trace(TO_RUWAIS),
    trace(TO_AL_AIN),
    trace(UP_THE_COAST),
    trace(TO_FUJAIRAH),
];

/** The roads a machine takes from Dubai to work in each emirate. */
const ROUTES: Record<EmirateId, string[]> = {
    'abu-dhabi': [
        trace([...TO_ABU_DHABI, ABU_DHABI]),
        trace(TO_RUWAIS),
        trace(TO_AL_AIN),
    ],
    dubai: [trace(TO_ABU_DHABI.slice(0, 3))],
    sharjah: [trace(UP_THE_COAST.slice(0, 3))],
    ajman: [trace(UP_THE_COAST.slice(0, 4))],
    'umm-al-quwain': [trace(UP_THE_COAST.slice(0, 6))],
    'ras-al-khaimah': [trace(UP_THE_COAST)],
    fujairah: [trace([...UP_THE_COAST.slice(0, 2), ...TO_FUJAIRAH])],
};

/** Which way each place's name is set from its dot, and in which view. */
const NAMES: Record<string, { side: 'left' | 'right' | 'over'; view?: View }> =
    {
        'abu-dhabi': { side: 'left', view: 'wide' },
        dubai: { side: 'left' },
        sharjah: { side: 'left', view: 'north' },
        ajman: { side: 'right', view: 'north' },
        'umm-al-quwain': { side: 'left', view: 'north' },
        'ras-al-khaimah': { side: 'left', view: 'north' },
        fujairah: { side: 'left', view: 'north' },
        'al-ain': { side: 'right', view: 'wide' },
        ruwais: { side: 'over', view: 'wide' },
        'jebel-ali': { side: 'right', view: 'north' },
    };

/**
 * Where KLC works: the seven emirates as a plain list of names, beside
 * their map with the roads out of Dubai. Nothing is boxed: the map lies
 * on the section's charcoal in fine lines. The first time it scrolls
 * into view the map draws itself: the borders, then the roads, then the
 * towns. After that it tours the emirates west to east on its own. For
 * each one the road to it lights up with a light running along it, the
 * emirate is shaded on the map and its name in the list turns white and
 * opens to say where in it the cranes mostly go; past Abu Dhabi the map
 * moves in on the north-east, where the other six sit close together.
 *
 * Pointing at an emirate, on the map or in the list, holds the tour on
 * it, and the button under the map stops and starts it. Each name opens
 * the quote form with that emirate chosen.
 *
 * The styles are under "Where we work" in site.css. Without scripts, or
 * for visitors who prefer reduced motion, the map is simply shown.
 */
export function Coverage() {
    const { t, href } = useLocale();
    const { company } = usePage().props;
    const copy = t.coverage;
    const root = useRef<HTMLElement>(null);
    const [active, setActive] = useState<EmirateId>('abu-dhabi');
    // still: shown as it is. pending: waiting below the screen.
    // in: drawing itself. live: touring.
    const [phase, setPhase] = useState<'still' | 'pending' | 'in' | 'live'>(
        'still',
    );
    const [touring, setTouring] = useState(true);
    const [held, setHeld] = useState(false);
    const [onScreen, setOnScreen] = useState(false);
    const view = viewOf(active);
    const camera = CAMERA[view];
    const [, , , support] = t.hero.stats;
    const dwell = active === 'abu-dhabi' ? 4400 : 2800;

    useEffect(() => {
        const el = root.current;
        const map = el?.querySelector('.s-reach-map');

        if (
            !el ||
            !map ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let timer = 0;

        const arrive = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                arrive.disconnect();
                setPhase('in');
                timer = window.setTimeout(() => setPhase('live'), 3000);
            },
            { threshold: 0.3 },
        );

        // A map still below the screen is hidden, to be drawn when it is
        // reached. One already on screen starts its tour as it is.
        const frame = requestAnimationFrame(() => {
            if (map.getBoundingClientRect().top > window.innerHeight * 0.85) {
                setPhase('pending');
                arrive.observe(map);
            } else {
                setPhase('live');
            }
        });

        const watch = new IntersectionObserver(([entry]) =>
            setOnScreen(entry.isIntersecting),
        );

        watch.observe(map);

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(timer);
            arrive.disconnect();
            watch.disconnect();
        };
    }, []);

    // The tour: on to the next emirate after a pause on this one.
    useEffect(() => {
        if (phase !== 'live' || !touring || held || !onScreen) {
            return;
        }

        const timer = window.setTimeout(
            () =>
                setActive(
                    (now) =>
                        EMIRATES[(EMIRATES.indexOf(now) + 1) % EMIRATES.length],
                ),
            dwell,
        );

        return () => window.clearTimeout(timer);
    }, [phase, touring, held, onScreen, active, dwell]);

    const point = (id: EmirateId) => {
        setActive(id);
        setHeld(true);
    };
    const running = phase === 'live' && touring && !held;
    // The lit road waits for the map to have drawn itself.
    const drawn = phase === 'live' || phase === 'still';

    return (
        <section
            ref={root}
            id="coverage"
            className={cn('s-reach s-on-dark', `is-${phase}`)}
            aria-labelledby="coverage-title"
        >
            <div className="s-wrap">
                <header data-reveal>
                    <p className="s-eyebrow">{copy.label}</p>
                    <h2
                        id="coverage-title"
                        className="s-display s-h2 s-reach-title"
                    >
                        {headingText(copy.lines)}
                    </h2>
                    <p className="s-lead s-reach-intro">{copy.intro}</p>
                </header>

                <div className="s-reach-grid">
                    <div className="s-reach-pick">
                        <ul
                            className={cn(
                                's-reach-list',
                                running && 'is-running',
                            )}
                            style={{ '--dwell': `${dwell}ms` } as CSSProperties}
                            onMouseLeave={() => setHeld(false)}
                        >
                            {EMIRATES.map((id, index) => (
                                <li
                                    key={id}
                                    className={cn(active === id && 'is-on')}
                                    style={{ '--i': index } as CSSProperties}
                                >
                                    <Link
                                        href={`${href('/quote')}?emirate=${id}`}
                                        onMouseEnter={() => point(id)}
                                        onFocus={() => point(id)}
                                        onBlur={() => setHeld(false)}
                                    >
                                        <span className="s-reach-name">
                                            {copy.emirates[id]}
                                        </span>
                                        <span className="s-reach-areas">
                                            <span>{copy.areas[id]}</span>
                                        </span>
                                        <ArrowUpRight
                                            className="s-reach-go s-flip"
                                            aria-hidden="true"
                                        />
                                        <span className="sr-only">
                                            {t.hero.primary}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>

                        <p className="s-reach-desk" data-reveal>
                            <span>{copy.desk}</span>
                            <a
                                href={`tel:${company.phone.replace(/\s+/g, '')}`}
                            >
                                <bdi className="s-num">{company.phone}</bdi>
                            </a>
                            <b>
                                <bdi className="s-num">
                                    {support.value}
                                    {support.suffix}
                                </bdi>
                            </b>
                        </p>
                    </div>

                    <div className="s-reach-side">
                        <div className="s-reach-map">
                            <svg
                                viewBox={`${-EDGE} ${-EDGE} ${uaeMap.width + 2 * EDGE} ${uaeMap.height + 2 * EDGE}`}
                                role="img"
                                aria-label={`${copy.label}: ${EMIRATES.map((id) => copy.emirates[id]).join(', ')}`}
                                style={
                                    {
                                        direction: 'ltr',
                                        '--zoom': camera.zoom,
                                    } as CSSProperties
                                }
                            >
                                <g
                                    className="s-reach-world"
                                    style={{
                                        transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
                                    }}
                                >
                                    {uaeMap.emirates.map((emirate, index) => (
                                        <path
                                            key={emirate.id}
                                            d={emirate.d}
                                            pathLength="1"
                                            className={cn(
                                                's-reach-land',
                                                active === emirate.id &&
                                                    'is-on',
                                            )}
                                            style={
                                                {
                                                    '--i': index,
                                                } as CSSProperties
                                            }
                                            onPointerEnter={(event) => {
                                                if (
                                                    event.pointerType ===
                                                    'mouse'
                                                ) {
                                                    point(
                                                        emirate.id as EmirateId,
                                                    );
                                                }
                                            }}
                                            onPointerLeave={() =>
                                                setHeld(false)
                                            }
                                            onClick={() =>
                                                setActive(
                                                    emirate.id as EmirateId,
                                                )
                                            }
                                        />
                                    ))}

                                    {ROADS.map((road, index) => (
                                        <path
                                            key={index}
                                            d={road}
                                            pathLength="1"
                                            className="s-reach-road"
                                            style={
                                                {
                                                    '--i': index,
                                                } as CSSProperties
                                            }
                                        />
                                    ))}

                                    {/* Drawn afresh for each emirate, so the
                                    road runs out from Dubai every time. */}
                                    {drawn && (
                                        <g
                                            key={active}
                                            className="s-reach-route"
                                        >
                                            {ROUTES[active].map(
                                                (route, index) => (
                                                    <g
                                                        key={index}
                                                        style={
                                                            {
                                                                '--i': index,
                                                            } as CSSProperties
                                                        }
                                                    >
                                                        <path
                                                            d={route}
                                                            pathLength="1"
                                                        />
                                                        <path
                                                            d={route}
                                                            pathLength="1"
                                                            className="s-reach-light"
                                                        />
                                                    </g>
                                                ),
                                            )}
                                        </g>
                                    )}

                                    {uaeMap.points.map((place, index) => {
                                        const name = NAMES[place.id];
                                        const isEmirate =
                                            place.id in copy.emirates;

                                        return (
                                            <g
                                                key={place.id}
                                                transform={`translate(${place.x} ${place.y})`}
                                            >
                                                <g
                                                    className={cn(
                                                        's-reach-pin',
                                                        `is-${name.side}`,
                                                        !isEmirate &&
                                                            'is-place',
                                                        place.id === 'dubai' &&
                                                            'is-hub',
                                                        place.id === active &&
                                                            'is-on',
                                                        name.view &&
                                                            name.view !==
                                                                view &&
                                                            'is-quiet',
                                                    )}
                                                    style={
                                                        {
                                                            '--i': index,
                                                        } as CSSProperties
                                                    }
                                                >
                                                    <circle
                                                        className="s-reach-ring"
                                                        r="9"
                                                    />
                                                    <circle
                                                        className="s-reach-dot"
                                                        r={isEmirate ? 9 : 6}
                                                    />
                                                    <text>
                                                        {isEmirate
                                                            ? copy.emirates[
                                                                  place.id as EmirateId
                                                              ]
                                                            : copy.places[
                                                                  place.id as PlaceId
                                                              ]}
                                                    </text>
                                                </g>
                                            </g>
                                        );
                                    })}
                                </g>
                            </svg>
                        </div>
                        <div className="s-reach-under">
                            <p className="s-reach-note">{copy.note}</p>
                            <button
                                type="button"
                                className="s-round s-reach-toggle"
                                onClick={() => setTouring((on) => !on)}
                                aria-label={touring ? copy.hold : copy.tour}
                                title={touring ? copy.hold : copy.tour}
                            >
                                {touring ? (
                                    <Pause aria-hidden="true" />
                                ) : (
                                    <Play aria-hidden="true" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
