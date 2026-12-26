import { useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

export type Point = { day: string; value: number; note?: string };

const HEIGHT = 200;
const TOP = 12;
const BOTTOM = 26;
const LEFT = 42;

const shortDay = (day: string) =>
    new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });

/** Whole numbers to rule the scale at, the last one above every value. */
function scale(max: number): number[] {
    const rough = Math.max(1, max) / 3;
    const size = 10 ** Math.floor(Math.log10(rough));
    const step = Math.max(
        1,
        [1, 2, 5, 10].map((n) => n * size).find((n) => n >= rough) ?? 1,
    );
    const count = Math.ceil(Math.max(1, max) / step);

    return Array.from({ length: count + 1 }, (_, index) => index * step);
}

/**
 * One measure over time, as a line for days or bars for weeks. Pointing at
 * it, or the arrow keys, reads out a value; the table under it has them all.
 */
export function Plot({
    kind,
    points,
    name,
    unit,
    dayLabel = 'Day',
    dayName = shortDay,
    say,
    tick: tickName = String,
}: {
    kind: 'line' | 'bar';
    points: Point[];
    /** What is measured, for people who cannot see the drawing. */
    name: string;
    /** "visitors", as in "12 visitors". */
    unit: [one: string, other: string];
    dayLabel?: string;
    /** How a point's date is written. */
    dayName?: (day: string) => string;
    /** Writes a value out, in place of the number and its unit. */
    say?: (value: number) => string;
    /** Writes a value on the scale. */
    tick?: (value: number) => string;
}) {
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [at, setAt] = useState<number | null>(null);

    useLayoutEffect(() => {
        const el = box.current;

        if (!el) {
            return;
        }

        const observer = new ResizeObserver(() => setWidth(el.clientWidth));
        observer.observe(el);

        return () => observer.disconnect();
    }, []);

    const ticks = scale(Math.max(...points.map((point) => point.value)));
    const top = ticks[ticks.length - 1];
    const floor = HEIGHT - BOTTOM;
    const slot = Math.max(1, width - LEFT - 8) / points.length;
    const x = (index: number) => LEFT + slot * (index + 0.5);
    const y = (value: number) => floor - (value / top) * (floor - TOP);
    const every = Math.ceil(
        points.length / Math.max(2, Math.floor(width / 90)),
    );
    const bar = Math.min(28, slot - 2);
    const shown = at === null ? null : points[at];
    const says = (value: number) =>
        say?.(value) ??
        `${value.toLocaleString('en')} ${value === 1 ? unit[0] : unit[1]}`;

    const onKey = (event: KeyboardEvent) => {
        const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];

        if (move) {
            event.preventDefault();
            setAt((now) =>
                Math.min(
                    points.length - 1,
                    Math.max(0, (now ?? points.length) + move),
                ),
            );
        }
    };

    return (
        <div>
            <div
                ref={box}
                className="relative rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
                style={{ height: HEIGHT }}
                tabIndex={0}
                role="img"
                aria-label={`${name}. Use the arrow keys to read the values.`}
                onKeyDown={onKey}
                onBlur={() => setAt(null)}
                onPointerLeave={() => setAt(null)}
                onPointerMove={(event) => {
                    const from =
                        event.currentTarget.getBoundingClientRect().left;
                    const index = Math.floor(
                        (event.clientX - from - LEFT) / slot,
                    );
                    setAt(Math.min(points.length - 1, Math.max(0, index)));
                }}
            >
                {width > 0 && (
                    <svg width={width} height={HEIGHT} aria-hidden="true">
                        {ticks.map((tick) => (
                            <g key={tick}>
                                <line
                                    x1={LEFT}
                                    x2={width}
                                    y1={y(tick)}
                                    y2={y(tick)}
                                    className="stroke-border"
                                />
                                <text
                                    x={LEFT - 8}
                                    y={y(tick) + 4}
                                    textAnchor="end"
                                    className="fill-muted-foreground text-[11px] tabular-nums"
                                >
                                    {tickName(tick)}
                                </text>
                            </g>
                        ))}
                        {points.map(
                            (point, index) =>
                                (points.length - 1 - index) % every === 0 && (
                                    <text
                                        key={point.day}
                                        x={x(index)}
                                        y={HEIGHT - 6}
                                        textAnchor={
                                            index === points.length - 1 &&
                                            slot < 40
                                                ? 'end'
                                                : 'middle'
                                        }
                                        className="fill-muted-foreground text-[11px]"
                                    >
                                        {dayName(point.day)}
                                    </text>
                                ),
                        )}
                        {kind === 'bar' ? (
                            points.map((point, index) => {
                                const height = floor - y(point.value);
                                const r = Math.min(4, height);

                                return point.value === 0 ? null : (
                                    <path
                                        key={point.day}
                                        d={`M${x(index) - bar / 2},${floor}v${r - height}q0,${-r} ${r},${-r}h${bar - 2 * r}q${r},0 ${r},${r}v${height - r}z`}
                                        className={
                                            at === null || at === index
                                                ? 'fill-(--plot)'
                                                : 'fill-(--plot) opacity-45'
                                        }
                                    />
                                );
                            })
                        ) : (
                            <>
                                {at !== null && (
                                    <line
                                        x1={x(at)}
                                        x2={x(at)}
                                        y1={TOP}
                                        y2={floor}
                                        className="stroke-muted-foreground/60"
                                    />
                                )}
                                <polyline
                                    points={points
                                        .map(
                                            (point, index) =>
                                                `${x(index)},${y(point.value)}`,
                                        )
                                        .join(' ')}
                                    className="fill-none stroke-(--plot)"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                    strokeLinecap="round"
                                />
                                <circle
                                    cx={x(at ?? points.length - 1)}
                                    cy={y(
                                        points[at ?? points.length - 1].value,
                                    )}
                                    r="5"
                                    strokeWidth="2"
                                    className="fill-(--plot) stroke-card"
                                />
                            </>
                        )}
                    </svg>
                )}
                {shown && at !== null && (
                    <div
                        className="pointer-events-none absolute top-0 z-10 rounded-md bg-coal px-3 py-2 text-xs whitespace-nowrap text-white shadow-lg"
                        role="status"
                        style={
                            at < points.length / 2
                                ? { left: x(at) + 12 }
                                : { right: width - x(at) + 12 }
                        }
                    >
                        <strong className="block text-sm font-semibold">
                            {says(shown.value)}
                        </strong>
                        <span className="text-white/75">
                            {dayLabel === 'Week of' && 'Week of '}
                            {dayName(shown.day)}
                            {shown.note && `, ${shown.note}`}
                        </span>
                    </div>
                )}
            </div>
            <details className="mt-3 text-xs text-muted-foreground">
                <summary className="w-fit cursor-pointer hover:text-foreground">
                    Show as a table
                </summary>
                <div className="mt-2 max-h-52 overflow-y-auto">
                    <table className="w-full tabular-nums">
                        <thead>
                            <tr>
                                <th className="py-1 text-start font-medium">
                                    {dayLabel}
                                </th>
                                <th className="py-1 text-end font-medium">
                                    {name}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {points.map((point) => (
                                <tr key={point.day} className="border-t">
                                    <td className="py-1">
                                        {dayName(point.day)}
                                    </td>
                                    <td className="py-1 text-end text-foreground">
                                        {say?.(point.value) ?? point.value}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}

/** The commonest answers, longest bar first, each with its number. */
export function Ranking({
    rows,
    empty,
    say = (value) => value.toLocaleString('en'),
}: {
    rows: { label: string; total: number }[];
    empty: string;
    say?: (value: number) => string;
}) {
    const most = Math.max(1, ...rows.map((row) => row.total));

    if (rows.length === 0) {
        return <p className="text-sm text-muted-foreground">{empty}</p>;
    }

    return (
        <ol className="grid gap-3 text-sm">
            {rows.map((row) => (
                <li key={row.label}>
                    <div className="flex justify-between gap-4">
                        <span className="min-w-0 truncate" title={row.label}>
                            {row.label}
                        </span>
                        <span className="font-medium tabular-nums">
                            {say(row.total)}
                        </span>
                    </div>
                    <div
                        className="mt-1 h-1.5 rounded-e-full bg-(--plot)"
                        style={{ width: `${(row.total / most) * 100}%` }}
                    />
                </li>
            ))}
        </ol>
    );
}
