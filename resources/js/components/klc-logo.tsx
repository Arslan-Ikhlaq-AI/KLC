import { useId } from 'react';
import type { SVGAttributes } from 'react';
import {
    BLOCK,
    BOOM_SIDE,
    BOOM_TOP,
    C,
    CAB,
    COLLARS,
    HEAD,
    HOOK,
    K,
    L,
    MARK,
    RAM,
    ROPES,
    STRIPES,
    SWOOSH,
    SWOOSH_LINE,
    VIEW,
    WEDGE,
    WHEELS,
} from '@/components/klc-logo-paths';
import { cn } from '@/lib/utils';

/*
 * The KLC logo, one drawing used three ways:
 *
 *   KlcLogo    the wordmark: K, L and C with a telescopic boom rising out
 *              of the K and a hook block hanging over the C. For bars and
 *              small sizes.
 *   KlcEmblem  the wordmark as a mobile crane: wheels under the L and C, a
 *              cab on the L's foot, a lift ram and a swoosh. For large
 *              placements.
 *   KlcMark    the K with a short boom and hook, for squares and icons.
 *
 * Letters, ropes and hook take the text colour of whatever they sit on:
 * charcoal on a light page, white on a dark one. The yellow is the theme's
 * brand yellow. The files for print and other uses are in resources/brand.
 */

type LogoProps = Omit<SVGAttributes<SVGSVGElement>, 'children' | 'viewBox'> & {
    /** Read out by screen readers. Empty inside a link that has its own label. */
    label?: string;
};

function naming(label: string) {
    return label
        ? ({ role: 'img', 'aria-label': label } as const)
        : ({ 'aria-hidden': true } as const);
}

function Letters() {
    return (
        <>
            <path d={K} className="fill-current" />
            <path d={L} className="fill-current" />
            <path d={C} className="fill-current" />
            <path d={WEDGE} className="fill-brand" />
        </>
    );
}

/** The boom: a lit top face, the side face, and a collar at each section. */
function Boom() {
    return (
        <>
            <path d={BOOM_SIDE} className="fill-brand" />
            <path d={BOOM_TOP} className="fill-brand-soft" />
            <path d={COLLARS} className="fill-coal" />
        </>
    );
}

/** Ropes, boom head, the striped hook block and the hook. */
function Load({ id }: { id: string }) {
    return (
        <>
            <path d={ROPES} className="stroke-current" strokeWidth="9" />
            <circle cx={HEAD.x} cy={HEAD.y} r="29" className="fill-brand" />
            <circle
                cx={HEAD.x}
                cy={HEAD.y}
                r="16.5"
                className="stroke-current"
                strokeWidth="13"
            />
            <path
                d={HOOK}
                className="stroke-current"
                strokeWidth="20"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <clipPath id={id}>
                <path d={BLOCK} />
            </clipPath>
            <path d={BLOCK} className="fill-brand" />
            <path d={STRIPES} className="fill-coal" clipPath={`url(#${id})`} />
            <path
                d={BLOCK}
                className="stroke-brand"
                strokeWidth="4"
                strokeLinejoin="round"
            />
        </>
    );
}

export function KlcLogo({ label = 'KLC', className, ...props }: LogoProps) {
    const id = useId();

    return (
        <svg
            viewBox={VIEW.logo}
            fill="none"
            {...naming(label)}
            className={cn('w-auto shrink-0', className)}
            {...props}
        >
            <Letters />
            <Boom />
            <Load id={`${id}block`} />
        </svg>
    );
}

export function KlcEmblem({
    label = 'KLC',
    name,
    className,
    ...props
}: LogoProps & {
    /** A line set under the drawing, as wide as the letters. */
    name?: string;
}) {
    const id = useId();
    const [x, y, width, height] = VIEW.emblem.split(' ');
    const full = Number(height) + (name ? 136 : 0);

    return (
        <svg
            viewBox={`${x} ${y} ${width} ${full}`}
            fill="none"
            {...naming(label)}
            className={cn('w-auto shrink-0', className)}
            {...props}
        >
            <path d={SWOOSH} className="fill-brand" />
            <path d={SWOOSH_LINE} className="fill-current" />

            {/* The lift ram runs up from behind the L to the boom. */}
            <path d={RAM.rod} stroke="#aeb5bf" strokeWidth="10" />
            <path d={RAM.barrel} stroke="#5b6472" strokeWidth="24" />

            {/* Wheel arches are cut out of the letters, whatever is behind. */}
            <mask
                id={`${id}arches`}
                maskUnits="userSpaceOnUse"
                x={x}
                y={y}
                width={width}
                height={height}
            >
                <rect x={x} y={y} width={width} height={height} fill="#fff" />
                {WHEELS.xs.map((cx) => (
                    <circle
                        key={cx}
                        cx={cx}
                        cy={WHEELS.y}
                        r={WHEELS.arch}
                        fill="#000"
                    />
                ))}
            </mask>
            <g mask={`url(#${id}arches)`}>
                <Letters />
            </g>
            {WHEELS.xs.map((cx) => (
                <g key={cx}>
                    <circle
                        cx={cx}
                        cy={WHEELS.y}
                        r={WHEELS.tyre}
                        className="fill-current"
                    />
                    <circle
                        cx={cx}
                        cy={WHEELS.y}
                        r="16"
                        className="fill-brand"
                    />
                    <circle
                        cx={cx}
                        cy={WHEELS.y}
                        r="5.5"
                        className="fill-coal"
                    />
                </g>
            ))}

            <path d={CAB.body} className="fill-brand" />
            <path d={CAB.glass} className="fill-coal" />
            <path d={CAB.pillar} className="stroke-brand" strokeWidth="6" />
            <path d={CAB.line} className="stroke-coal/20" strokeWidth="5" />

            <Boom />
            <circle
                cx={RAM.pin.x}
                cy={RAM.pin.y}
                r={RAM.pin.r}
                className="fill-current"
            />
            <Load id={`${id}block`} />

            {name && (
                <text
                    x={Number(x) + Number(width) / 2}
                    y="938"
                    textAnchor="middle"
                    textLength="1130"
                    direction="ltr"
                    className="fill-current"
                    style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 146,
                        fontWeight: 800,
                    }}
                >
                    {name}
                </text>
            )}
        </svg>
    );
}

export function KlcMark({ label = 'KLC', className, ...props }: LogoProps) {
    const id = useId();

    return (
        <svg
            viewBox={VIEW.mark}
            fill="none"
            {...naming(label)}
            className={cn('shrink-0', className)}
            {...props}
        >
            <path d={MARK.k} className="fill-current" />
            <path d={WEDGE} className="fill-brand" />
            <path d={MARK.side} className="fill-brand" />
            <path d={MARK.top} className="fill-brand-soft" />
            <g transform={MARK.shift}>
                <Load id={`${id}block`} />
            </g>
        </svg>
    );
}
