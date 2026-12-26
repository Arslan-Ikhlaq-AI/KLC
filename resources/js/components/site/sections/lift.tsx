import { Link } from '@inertiajs/react';
import { ArrowDown, ArrowRight, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { ButtonArrow, headingText } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';

/*
 * The drawing is 680 units square: a mobile crane seen from the side,
 * working over its rear, with the load on its hook. It is a sketch, not a
 * scale drawing. Everything that changes with the size of the crane is in
 * the lists below, one entry per class, and the crane is drawn anywhere
 * between two classes by mixing their entries.
 */

/** The classes on the scale, in tonnes. The copy lists them in this order. */
const TONNES = [50, 100, 200, 500, 1000];
const COUNT = TONNES.length;
const LAST = COUNT - 1;

const VIEW = 680;
const GROUND = 604;
/** The top of the carrier's frame. */
const DECK = 558;
/** The carrier's front bumper. */
const FRONT = 40;
const WHEEL = 14;

/** The carrier, from the bumper to behind its last axle. */
const CARRIER = [216, 238, 260, 302, 336];
/** The middle of the slew ring, from the bumper. */
const SLEW = [147, 162, 177, 205, 228];
/** How large the upper works are drawn. */
const UPPER = [0.9, 0.96, 1.02, 1.1, 1.18];
/** The boom, from its foot to the sheave at its head. */
const REACH = [290, 345, 400, 468, 530];
/** The boom's angle from the ground, in degrees. */
const LUFF = [52, 55, 57, 59, 60];
/** Counterweight slabs on the back of the upper works. */
const SLABS = [2, 3, 4, 6, 8];
/** The front outrigger, from the bumper. The rear one is at the tail. */
const JACK = [128, 123, 150, 138, 138];

/**
 * Nine wheels. Each entry is where a wheel sits, from the bumper, and
 * whether the class has it: 4, 5, 6, 8 and 9 axles. A wheel a class does
 * not have waits behind its neighbour and rolls out as the carrier grows.
 */
const AXLES: [number, number][][] = [
    [
        [58, 1],
        [90, 1],
        [90, 0],
        [90, 0],
        [166, 0],
        [166, 0],
        [166, 0],
        [166, 1],
        [198, 1],
    ],
    [
        [58, 1],
        [90, 1],
        [90, 0],
        [90, 0],
        [156, 0],
        [156, 0],
        [156, 1],
        [188, 1],
        [220, 1],
    ],
    [
        [58, 1],
        [90, 1],
        [122, 1],
        [122, 0],
        [178, 0],
        [178, 0],
        [178, 1],
        [210, 1],
        [242, 1],
    ],
    [
        [58, 1],
        [90, 1],
        [122, 1],
        [154, 1],
        [186, 0],
        [186, 1],
        [218, 1],
        [250, 1],
        [282, 1],
    ],
    [
        [58, 1],
        [90, 1],
        [122, 1],
        [154, 1],
        [186, 1],
        [218, 1],
        [250, 1],
        [282, 1],
        [314, 1],
    ],
];

/**
 * The load each class is shown lifting: how far it hangs below the hook,
 * half its width, how high the place it is set on stands, and what it
 * weighs in tonnes. The drawings are in `Loads`, and the places they are
 * set on in `Sites`, in the same order.
 */
const LOADS = [
    { height: 66, half: 36, clear: 168, weight: 8 },
    { height: 62, half: 66, clear: 218, weight: 14 },
    { height: 68, half: 88, clear: 252, weight: 45 },
    { height: 207, half: 34, clear: 158, weight: 130 },
    { height: 136, half: 100, clear: 252, weight: 300 },
];

/*
 * One class's stretch of the scroll, in parts of 1. The load of the class
 * before is let go, the crane changes class, the hook comes down to the
 * new load, takes its weight, hoists it and sets it down. What is left of
 * the stretch is a pause, so the page can rest on a finished lift.
 */
const LET_GO = 0.06;
const CHANGED = 0.26;
const HOOKED = 0.4;
const WEIGHED = 0.47;
const HOISTED = 0.82;
const SEATED = 0.9;
/** How far over its place a load is carried before it is set down. */
const OVER = 12;
/** How far above a load the hook waits before it comes down. */
const IDLE = 130;
/** The scroll the crane takes to arrive, measured in classes. */
const ARRIVAL = 0.55;
/**
 * How closely each class is looked at. The small cranes are drawn larger
 * than life so they are not lost in the room the largest needs, and the
 * view draws back as the crane grows. It is held at the ground by the
 * crane's bumper, so the ground line never moves.
 */
const ZOOM = [1.26, 1.15, 1.1, 1.04, 1];
const HELD_X = 24;

/* The upper works, in their own units: the slew ring's middle on the deck
   is 0,0 and up is negative. */

/** Where the boom's foot is pinned. */
const PIVOT = { x: -18, y: -58 };
/** Where the luffing ram stands, and how far up the boom it pushes. */
const RAM = { x: 30, y: -20 };
const RAM_AT = 96;
const BARREL = 56;
/** One boom section, and the head beyond the last of them. */
const SECTION = 150;
const HEAD = 8;
/** The boom as it travels: every section in, and nearly flat. */
const STOWED = SECTION + HEAD;
const STOWED_LUFF = 8;
/** Depth of each section: the base, then the four that slide out of it. */
const DEPTH = [22, 18.8, 15.6, 12.4, 9.2];
/** The hook block, from the top of its cheeks to the bowl of the hook. */
const BLOCK = 40;
/** The least rope between the boom head and the block. */
const SHORT = 12;
/** How far off stage the crane waits before it drives in. */
const AWAY = 560;

const RAD = Math.PI / 180;

/** Everything that moves, at one moment of the scroll. */
type Scene = {
    /** The class whose stretch of the scroll this is. */
    k: number;
    /** Where the crane is on the scale: 0 is the first class, 4 the last. */
    at: number;
    /** How far the crane still has to drive, how far its jacks are down,
        and how far its boom is up: each from 0 to 1, bar the drive. */
    drive: number;
    jack: number;
    setup: number;
    /** Height of the hook's bowl in the drawing. */
    bowl: number;
    /** The hook's swing, in radians, and how firmly a standing load holds
        it still, from 0 to 1. */
    swing: number;
    held: number;
    /** The load on the hook, if any, the one the load indicator reads,
        and how much of its weight the crane has taken. */
    hung: number;
    weigh: number;
    taken: number;
    /** For each class: how solid its load, its slings and the place the
        load is set on are drawn. */
    show: number[];
    sling: number[];
    site: number[];
    /** The class whose words are shown, and the step of the lift. */
    active: number;
    step: number;
    /** How far through the whole section the scroll is. */
    drift: number;
};

type Attrs = Record<string, string | number>;

function clamp(value: number, low: number, high: number) {
    return Math.min(high, Math.max(low, value));
}

function lerp(from: number, to: number, part: number) {
    return from + (to - from) * part;
}

/** Slow away, slow to a stop. */
function smooth(part: number) {
    return part < 0.5 ? 4 * part ** 3 : 1 - (-2 * part + 2) ** 3 / 2;
}

function round(value: number) {
    return Math.round(value * 100) / 100;
}

/** A list read part-way between two of its entries. */
function mix(list: number[], at: number) {
    const place = clamp(at, 0, list.length - 1);
    const low = Math.floor(place);
    const high = Math.min(list.length - 1, low + 1);

    return lerp(list[low], list[high], place - low);
}

/** The hook's height with the load standing on the ground, and set down. */
function resting(load: number) {
    return GROUND - LOADS[load].height;
}

function carried(load: number) {
    return GROUND - LOADS[load].clear - LOADS[load].height;
}

/** The figure on the scale: exact on a class, rounded between two. */
function tonnesAt(at: number) {
    const near = Math.round(at);

    if (Math.abs(at - near) < 0.012) {
        return TONNES[near];
    }

    const raw = mix(TONNES, at);
    const step = raw < 200 ? 5 : raw < 500 ? 10 : 25;

    return Math.round(raw / step) * step;
}

/** How far the sheave at the boom's head stands from the slew ring. */
function throwOf(boom: number, luff: number, size: number) {
    return (
        (PIVOT.x +
            boom * Math.cos(luff * RAD) +
            5 * Math.sin(luff * RAD) +
            4.5) *
        size
    );
}

/** Where each class's hook hangs once the crane is set up: its load
    stands, and is set down, straight under it. */
const HOOK_X = TONNES.map((_, k) =>
    round(FRONT + SLEW[k] + throwOf(REACH[k] / UPPER[k], LUFF[k], UPPER[k])),
);

/**
 * The scene at one point of the scroll. `progress` runs from 0 to 5, one
 * for each class; `entry` runs from 0 to 1 while the crane arrives.
 */
function pose(progress: number, entry: number): Scene {
    const place = clamp(progress, 0, COUNT);
    const k = Math.min(LAST, Math.floor(place));
    const before = k - 1;
    // The first class has no crane to change from, so its stretch opens
    // with the hook already on its way down.
    const u = k === 0 ? lerp(CHANGED, 1, place) : place - k;
    const span = (from: number, to: number) =>
        clamp((u - from) / (to - from), 0, 1);
    const change = smooth(span(LET_GO, CHANGED));

    let bowl: number;

    if (k > 0 && u < CHANGED) {
        bowl = lerp(carried(before), resting(k) - IDLE, change);
    } else if (u < HOOKED) {
        bowl = lerp(
            resting(k) - IDLE,
            resting(k),
            smooth(span(CHANGED, HOOKED)),
        );
    } else if (u < HOISTED) {
        bowl = lerp(
            resting(k),
            carried(k) - OVER,
            smooth(span(WEIGHED, HOISTED)),
        );
    } else {
        bowl = lerp(
            carried(k) - OVER,
            carried(k),
            smooth(span(HOISTED, SEATED)),
        );
    }

    const letGo = k > 0 && u < LET_GO;
    const fresh = k === 0 ? clamp((entry - 0.5) / 0.3, 0, 1) : span(0.17, 0.27);
    const ground =
        k === 0 ? clamp((entry - 0.3) / 0.4, 0, 1) : span(0.14, 0.24);
    const gone = 1 - span(LET_GO, 0.15);

    return {
        k,
        at: k === 0 ? 0 : before + change,
        drive: -AWAY * (1 - clamp(entry / 0.5, 0, 1)) ** 3,
        jack: smooth(clamp((entry - 0.5) / 0.14, 0, 1)),
        setup: clamp((entry - 0.62) / 0.38, 0, 1),
        bowl,
        swing: 0,
        held: Math.max(
            k > 0 ? 1 - span(LET_GO, LET_GO + 0.05) : 0,
            span(HOOKED - 0.06, HOOKED - 0.02) *
                (1 - span(WEIGHED, WEIGHED + 0.06)),
            span(HOISTED + 0.02, SEATED),
        ),
        hung: u >= HOOKED ? k : letGo ? before : -1,
        weigh: letGo ? before : k,
        taken: letGo ? 1 : span(HOOKED, WEIGHED),
        show: LOADS.map((_, load) =>
            load === k ? fresh : load === before ? gone : 0,
        ),
        sling: LOADS.map((_, load) =>
            load === k
                ? span(HOOKED - 0.03, HOOKED + 0.02)
                : load === before
                  ? 1 - span(0, LET_GO)
                  : 0,
        ),
        site: LOADS.map((_, load) =>
            load === k ? ground : load === before ? gone : 0,
        ),
        active: k > 0 && u < 0.16 ? before : k,
        step:
            u < CHANGED
                ? 0
                : u < HOOKED
                  ? 1
                  : u < WEIGHED
                    ? 2
                    : u < HOISTED
                      ? 3
                      : 4,
        drift: (clamp(entry, 0, 1) * ARRIVAL + place) / (ARRIVAL + COUNT),
    };
}

/** A crane of one class, set up, with its load set down in its place. */
function settled(load: number) {
    return pose(load + 0.999, 1);
}

/**
 * Works the drawing out for one moment: the attributes of every part that
 * moves, keyed by the part's name, and where the labels over it go.
 */
function figure(scene: Scene) {
    const at = scene.at;
    const length = mix(CARRIER, at);
    const slew = FRONT + mix(SLEW, at);
    const size = mix(UPPER, at);
    const up = smooth(scene.setup);
    const boom = lerp(STOWED * size, mix(REACH, at), up) / size;
    const luff = lerp(STOWED_LUFF, mix(LUFF, at), up);
    const cos = Math.cos(luff * RAD);
    const sin = Math.sin(luff * RAD);
    const out = Math.max(0, boom - STOWED) / 4;
    // The body rises a little as the jacks take its weight.
    const rise = -3 * scene.jack;
    const pad = lerp(GROUND - 21, GROUND - 2, scene.jack);
    // A load standing on the ground, or on its place, holds the hook still.
    const swing = scene.swing * (1 - scene.held);
    const zoom = mix(ZOOM, at);
    /** Where a point of the drawing is seen, through the camera. */
    const seen = (x: number, y: number, solidity: number) =>
        [
            HELD_X + (x - HELD_X) * zoom,
            GROUND + (y - GROUND) * zoom,
            solidity,
        ] as [number, number, number];

    // The sheave at the boom's head, and the rope's fall from it.
    const headX = slew + scene.drive + throwOf(boom, luff, size);
    const headY = DECK + rise + (PIVOT.y - boom * sin + 5 * cos) * size;
    const bowl = Math.max(scene.bowl, headY + (SHORT + BLOCK) * size);
    const rope = bowl - BLOCK * size - headY;
    const hookX = headX + rope * Math.sin(swing);
    const hookY = headY + rope * Math.cos(swing);
    const bowlX = headX + (bowl - headY) * Math.sin(swing);
    const bowlY = headY + (bowl - headY) * Math.cos(swing);
    const strand = 1.7 * size;

    // The ram, from its foot to the point it pushes on under the boom.
    const ramX = PIVOT.x + RAM_AT * cos + 9 * sin;
    const ramY = PIVOT.y - RAM_AT * sin + 9 * cos;
    const ramLength = Math.hypot(ramX - RAM.x, ramY - RAM.y);

    const read = LOADS[scene.weigh];
    const hangs = scene.hung === scene.weigh;
    const under = bowlY + read.height;
    const beside = bowlX + read.half + 16;
    const lifted = hangs
        ? clamp((GROUND - under - 14) / 40, 0, 1) * scene.sling[scene.weigh]
        : 0;

    const parts: Record<string, Attrs> = {
        far: { transform: `translate(${round(-90 * scene.drift)} 0)` },
        cam: {
            transform: `translate(${HELD_X} ${GROUND}) scale(${zoom.toFixed(4)}) translate(${-HELD_X} ${-GROUND})`,
        },
        rig: { transform: `translate(${round(scene.drive)} ${round(rise)})` },
        shade: {
            cx: round(FRONT + scene.drive + length / 2 + 12),
            rx: round(length / 2 + 36),
        },
        frame: { width: round(length - 20) },
        deck: { width: round(length - 20) },
        stripe: { width: round(length - 30) },
        'jack-0': { transform: `translate(${round(FRONT + mix(JACK, at))} 0)` },
        'jack-1': { transform: `translate(${round(FRONT + length + 11)} 0)` },
        'leg-0': { height: round(pad - DECK - 14) },
        'leg-1': { height: round(pad - DECK - 14) },
        'pad-0': { y: round(pad) },
        'pad-1': { y: round(pad) },
        upper: {
            transform: `translate(${round(slew)} ${DECK}) scale(${size.toFixed(4)})`,
        },
        boom: {
            transform: `translate(${PIVOT.x} ${PIVOT.y}) rotate(${round(-luff)})`,
        },
        line: { x2: round(4 * out + STOWED - 2) },
        rod: { x2: round(ramX), y2: round(ramY) },
        barrel: {
            x2: round(RAM.x + ((ramX - RAM.x) / ramLength) * BARREL),
            y2: round(RAM.y + ((ramY - RAM.y) / ramLength) * BARREL),
        },
        'fall-a': {
            x1: round(headX - strand),
            y1: round(headY),
            x2: round(hookX - strand),
            y2: round(hookY),
        },
        'fall-b': {
            x1: round(headX + strand),
            y1: round(headY),
            x2: round(hookX + strand),
            y2: round(hookY),
        },
        hook: {
            transform: `translate(${round(hookX)} ${round(hookY)}) rotate(${round(-swing / RAD)}) scale(${size.toFixed(4)})`,
        },
        radius: {
            x1: round(slew + scene.drive),
            x2: round(headX),
            opacity: round(up),
        },
        height: {
            x1: round(beside),
            x2: round(beside),
            y2: round(under),
            opacity: round(lifted),
        },
    };

    const mixAxle = (wheel: number, column: 0 | 1) =>
        mix(
            AXLES.map((row) => row[wheel][column]),
            at,
        );

    for (let wheel = 0; wheel < 9; wheel++) {
        parts[`wheel-${wheel}`] = {
            transform: `translate(${round(FRONT + mixAxle(wheel, 0))} ${GROUND - WHEEL}) rotate(${round(scene.drive / WHEEL / RAD)})`,
            opacity: round(mixAxle(wheel, 1)),
        };
    }

    const slabs = mix(SLABS, at);

    for (let slab = 0; slab < 8; slab++) {
        const on = clamp(slabs - slab, 0, 1);

        parts[`slab-${slab}`] = {
            transform: `translate(0 ${round(-30 * (1 - on))})`,
            opacity: round(on),
        };
    }

    for (let section = 1; section <= 4; section++) {
        parts[`tele-${section}`] = {
            transform: `translate(${round(section * out)} 0)`,
        };
    }

    for (let load = 0; load < COUNT; load++) {
        // A load is on the hook, or standing where it was picked up, or
        // standing where it was set down.
        const onHook = load === scene.hung;
        const x = onHook ? bowlX : HOOK_X[load];
        const y = onHook
            ? bowlY
            : load < scene.k
              ? carried(load)
              : resting(load);
        const high = clamp(
            (GROUND - y - LOADS[load].height) / LOADS[load].clear,
            0,
            1,
        );

        parts[`load-${load}`] = {
            transform: `translate(${round(x)} ${round(y)}) rotate(${round(onHook ? -swing / RAD : 0)})`,
            opacity: round(scene.show[load]),
        };
        parts[`sling-${load}`] = { opacity: round(scene.sling[load]) };
        parts[`drop-${load}`] = {
            cx: round(x),
            rx: round(LOADS[load].half * (1.05 - 0.4 * high)),
            opacity: round(scene.show[load] * (0.17 - 0.13 * high)),
        };
        parts[`site-${load}`] = {
            transform: `translate(${HOOK_X[load]} ${round(GROUND + 16 * (1 - scene.site[load]))})`,
            opacity: round(scene.site[load]),
        };
    }

    return {
        parts,
        headX,
        tonnes: tonnesAt(at),
        weight: Math.round(read.weight * scene.taken),
        /** Where the labels over the drawing go, and how solid each is. */
        marks: {
            weight: seen(
                hookX + 17 * size,
                hookY + 11 * size,
                scene.sling[scene.weigh],
            ),
            radius: seen((slew + scene.drive + headX) / 2, GROUND + 40, up),
            height: seen(beside + 7, (GROUND + under) / 2, lifted),
        },
    };
}

/** The drawing before any script has run: the first class, load set down. */
const REST = figure(settled(0));

/** The name of a moving part, with the attributes it starts with. */
function part(name: string): Attrs {
    return { 'data-p': name, ...REST.parts[name] };
}

/** A far line of rooftops, for the ground to end against. */
const SKYLINE = (() => {
    const blocks = [
        [58, 34],
        [30, 62],
        [46, 44],
        [24, 88],
        [66, 30],
        [38, 56],
        [28, 104],
        [54, 40],
        [34, 70],
        [72, 26],
        [26, 80],
        [48, 48],
    ];
    let path = `M-900 ${GROUND}`;

    for (let x = -900, index = 0; x < 1900; index++) {
        const [width, height] = blocks[index % blocks.length];

        path += `V${GROUND - height}h${width}`;
        x += width;
    }

    return `${path}V${GROUND}Z`;
})();

const BOLTS = [0, 72, 144, 216, 288].map((turn) => ({
    x: round(4.6 * Math.cos(turn * RAD)),
    y: round(4.6 * Math.sin(turn * RAD)),
}));

/** The crane: carrier, upper works and boom. */
function Crane({ flip }: { flip: boolean }) {
    return (
        <g {...part('rig')}>
            {Array.from({ length: 9 }, (_, wheel) => (
                <g key={wheel} {...part(`wheel-${wheel}`)}>
                    <circle r={WHEEL} fill="#15191c" />
                    <circle r="7.4" fill="#dde1e6" stroke="#8a919b" />
                    {BOLTS.map((bolt, index) => (
                        <circle
                            key={index}
                            cx={bolt.x}
                            cy={bolt.y}
                            r="0.9"
                            fill="#5b6472"
                        />
                    ))}
                    <circle r="2.4" className="fill-coal" />
                </g>
            ))}

            {/* The carrier's frame, with the driving cab at its front. */}
            <rect
                {...part('frame')}
                x={FRONT + 42}
                y={DECK}
                height="24"
                rx="3"
                className="fill-coal"
            />
            <rect
                {...part('deck')}
                x={FRONT + 42}
                y={DECK - 2}
                height="4"
                rx="1.5"
                fill="#3b4249"
            />
            <rect
                {...part('stripe')}
                x={FRONT + 47}
                y={DECK + 11}
                height="2.6"
                rx="1.3"
                className="fill-brand"
            />
            <path
                d={`M${FRONT - 2} 584V561l9-26a3 3 0 0 1 2.800-2H${FRONT + 42}a3 3 0 0 1 3 3v48Z`}
                className="fill-brand"
            />
            <path
                d={`M${FRONT + 10.5} 538H${FRONT + 40}v17H${FRONT + 4.6}Z`}
                fill="#2b3640"
            />
            <path
                d={`M${FRONT + 14} 541.500h12`}
                stroke="#6f7f8c"
                strokeWidth="1.3"
                strokeLinecap="round"
            />
            <path
                d={`M${FRONT + 26} 559v23`}
                stroke="#1f2428"
                strokeOpacity="0.28"
            />
            <rect
                x={FRONT + 21}
                y="528.600"
                width="8"
                height="4.600"
                rx="2"
                className="fill-brand-soft"
            />
            <rect
                x={FRONT - 5}
                y="577"
                width="14"
                height="7"
                rx="2"
                className="fill-coal"
            />
            <circle cx={FRONT + 1.5} cy="568" r="2.200" fill="#fff6d6" />

            {/* The outriggers: a leg and a pad at each end. */}
            {[0, 1].map((jack) => (
                <g key={jack} {...part(`jack-${jack}`)}>
                    <rect
                        x="-8"
                        y={DECK + 5}
                        width="16"
                        height="12"
                        rx="2"
                        fill="#2b3136"
                    />
                    <rect
                        {...part(`leg-${jack}`)}
                        x="-3.500"
                        y={DECK + 14}
                        width="7"
                        fill="#c3c8cf"
                        stroke="#7b838d"
                        strokeWidth="0.8"
                    />
                    <rect
                        {...part(`pad-${jack}`)}
                        x="-13"
                        width="26"
                        height="5"
                        rx="1.5"
                        className="fill-coal"
                    />
                </g>
            ))}

            <g {...part('upper')}>
                <rect x="-22" y="-6" width="44" height="6" fill="#2b3136" />
                <rect
                    x="-70"
                    y="-14"
                    width="126"
                    height="8"
                    rx="2"
                    className="fill-coal"
                />

                {/* Counterweight, a slab at a time. */}
                {Array.from({ length: 8 }, (_, slab) => (
                    <g key={slab} {...part(`slab-${slab}`)}>
                        <rect
                            x="-70"
                            y={-22 - slab * 9}
                            width="36"
                            height="8"
                            rx="1.5"
                            fill="#262c31"
                        />
                        <rect
                            x="-70"
                            y={-22 - slab * 9}
                            width="5"
                            height="8"
                            rx="1.5"
                            className="fill-brand"
                        />
                        <rect
                            x="-63"
                            y={-21 - slab * 9}
                            width="27"
                            height="1"
                            fill="#fff"
                            opacity="0.14"
                        />
                    </g>
                ))}

                {/* The luffing ram, behind the boom it holds up. */}
                <line
                    {...part('rod')}
                    x1={RAM.x}
                    y1={RAM.y}
                    stroke="#c3c8cf"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                />
                <line
                    {...part('barrel')}
                    x1={RAM.x}
                    y1={RAM.y}
                    stroke="#353c43"
                    strokeWidth="9"
                    strokeLinecap="round"
                />

                <g {...part('boom')}>
                    <line
                        {...part('line')}
                        x1="4"
                        y1="-14"
                        y2={-DEPTH[4] / 2 - 2}
                        stroke="#3a4046"
                        strokeWidth="0.9"
                    />
                    {[4, 3, 2, 1].map((section) => (
                        <g key={section} {...part(`tele-${section}`)}>
                            <rect
                                y={-DEPTH[section] / 2}
                                width={SECTION}
                                height={DEPTH[section]}
                                rx="1.5"
                                fill="url(#lift-boom)"
                            />
                            {section === 4 ? (
                                <>
                                    <path
                                        d={`M${SECTION - 4} -4.600L${SECTION + 13} -3.200V8.600a2 2 0 0 1-2 2h-5L${SECTION - 4} 4.600Z`}
                                        fill="#d79f00"
                                    />
                                    <circle
                                        cx={SECTION + HEAD}
                                        cy="5"
                                        r="4.500"
                                        className="fill-coal"
                                    />
                                    <circle
                                        cx={SECTION + HEAD}
                                        cy="5"
                                        r="1.400"
                                        fill="#c3c8cf"
                                    />
                                </>
                            ) : (
                                <rect
                                    x={SECTION - 7}
                                    y={-DEPTH[section] / 2 - 1}
                                    width="7"
                                    height={DEPTH[section] + 2}
                                    rx="1.2"
                                    fill="#d79f00"
                                />
                            )}
                        </g>
                    ))}
                    <rect
                        x="-12"
                        y={-DEPTH[0] / 2}
                        width={SECTION + 12}
                        height={DEPTH[0]}
                        rx="2"
                        fill="url(#lift-boom)"
                    />
                    <rect
                        x={SECTION - 8}
                        y={-DEPTH[0] / 2 - 1}
                        width="8"
                        height={DEPTH[0] + 2}
                        rx="1.5"
                        fill="#d79f00"
                    />
                    <path
                        d="M22 -11v22M28 -11v22"
                        stroke="#1f2428"
                        strokeWidth="2.6"
                    />
                    {/* The name reads the right way round when the drawing
                        is mirrored for Arabic. */}
                    <text
                        x="82"
                        y="4.900"
                        textAnchor="middle"
                        className="s-lift-letter"
                        transform={
                            flip ? 'translate(164 0) scale(-1 1)' : undefined
                        }
                    >
                        KLC
                    </text>
                </g>

                {/* The machinery house, the boom's foot and the cab. */}
                <path
                    d="M-32 -14v-30a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4v30Z"
                    fill="#e2a900"
                />
                <path
                    d="M-24 -40v16M-18 -40v16M-12 -40v16"
                    stroke="#1f2428"
                    strokeOpacity="0.4"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                />
                <path d="M-34 -46L-18 -70L-2 -46Z" fill="#d79f00" />
                <circle cx={PIVOT.x} cy={PIVOT.y} r="4" className="fill-coal" />
                <circle cx={PIVOT.x} cy={PIVOT.y} r="1.500" fill="#c3c8cf" />
                <path
                    d="M22 -14v-36a3 3 0 0 1 3-3h20l15 21v18Z"
                    className="fill-brand"
                />
                <path d="M26 -49h17.500L55 -32.500V-30H26Z" fill="#2b3640" />
                <path
                    d="M29.500 -45.500h10"
                    stroke="#6f7f8c"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                />
                <rect x="22" y="-18" width="38" height="4" fill="#d79f00" />
            </g>
        </g>
    );
}

const body = 's-lift-body';
const fine = 's-lift-fine';
const sling = 's-lift-sling';
const built = 's-lift-site';
const faint = 's-lift-site-fine';
const solid = 's-lift-site-solid';

/**
 * Where each load is set down, drawn from the foot of the hook's fall:
 * 0,0 is the ground under the hook and up is negative. Only the place for
 * the class in hand is shown. Each top stands at its load's `clear`.
 */
function Sites() {
    return (
        <>
            {/* A tower block: the chiller goes on its roof. */}
            <g {...part('site-0')}>
                <path d="M-54 0V-168H124V0Z" className={built} />
                <path
                    d="M-54 -28H124M-54 -56H124M-54 -84H124M-54 -112H124M-54 -140H124M-32 -168V0M-10 -168V0M12 -168V0M34 -168V0M56 -168V0M78 -168V0M100 -168V0"
                    className={faint}
                />
                <rect x="60" y="-26" width="36" height="26" className={solid} />
                <path d="M66 -168v-17h46v17" className={built} />
                <path
                    d="M72 -180h34M72 -175h34M72 -170.500h34"
                    className={faint}
                />
                <rect
                    x="-58"
                    y="-171"
                    width="186"
                    height="4"
                    rx="1"
                    className={solid}
                />
            </g>

            {/* A steel frame: the truss goes on the two near columns. */}
            <g {...part('site-1')}>
                <path
                    d="M66 -226L128 -242L190 -226M66 -218H190M97 -234V-218M128 -242V-218M159 -234V-218M66 -218L97 -234M97 -218L128 -242L159 -218M159 -234L190 -218"
                    className={faint}
                />
                <path d="M66 0L186 -104M186 0L66 -104" className={faint} />
                <rect
                    x="-66"
                    y="-218"
                    width="8"
                    height="218"
                    className={built}
                />
                <rect
                    x="58"
                    y="-218"
                    width="8"
                    height="218"
                    className={built}
                />
                <rect
                    x="186"
                    y="-226"
                    width="8"
                    height="226"
                    className={built}
                />
                <path
                    d="M-72 -1.500h20M52 -1.500h20M180 -1.500h20"
                    className="s-lift-site-foot"
                />
            </g>

            {/* Bridge piers: the beam goes across the two near ones. */}
            <g {...part('site-2')}>
                <rect
                    x="90"
                    y="-270"
                    width="174"
                    height="18"
                    rx="1"
                    className={built}
                />
                <path
                    d="M104 -265.500H250M104 -256.500H250"
                    className={faint}
                />
                {[-88, 88, 266].map((x) => (
                    <g key={x} transform={`translate(${x} 0)`}>
                        <rect
                            x="-8"
                            y="-238"
                            width="16"
                            height="238"
                            className={built}
                        />
                        <path
                            d="M-20 -252H20V-244L8 -238H-8L-20 -244Z"
                            className={built}
                        />
                        <rect
                            x="-12"
                            y="-5"
                            width="24"
                            height="5"
                            className={solid}
                        />
                    </g>
                ))}
            </g>

            {/* A table top in a refinery, beside its pipe rack: the column
                stands on it. */}
            <g {...part('site-3')}>
                <path
                    d="M84 -64H200M84 -104H200M84 -110H200M84 -115H200M84 -70H200"
                    className={faint}
                />
                {[84, 140, 196].map((x) => (
                    <rect
                        key={x}
                        x={x}
                        y="-104"
                        width="5"
                        height="104"
                        className={built}
                    />
                ))}
                <path
                    d="M-41 0L41 -146M41 0L-41 -146M-46 -74H46"
                    className={faint}
                />
                <rect
                    x="-46"
                    y="-146"
                    width="9"
                    height="146"
                    className={built}
                />
                <rect
                    x="37"
                    y="-146"
                    width="9"
                    height="146"
                    className={built}
                />
                <rect
                    x="-56"
                    y="-158"
                    width="112"
                    height="12"
                    rx="1"
                    className={built}
                />
                <path
                    d="M-52 -1.500h22M30 -1.500h22"
                    className="s-lift-site-foot"
                />
            </g>

            {/* A braced steel structure: the reactor goes on top of it. */}
            <g {...part('site-4')}>
                <path
                    d="M-57 -244L57 -168M57 -244L-57 -168M-57 -168L57 -84M57 -168L-57 -84M-57 -84L57 0M57 -84L-57 0"
                    className={faint}
                />
                <path d="M-62 -168H62M-62 -84H62" className={built} />
                <rect
                    x="-67"
                    y="-244"
                    width="10"
                    height="244"
                    className={built}
                />
                <rect
                    x="57"
                    y="-244"
                    width="10"
                    height="244"
                    className={built}
                />
                <rect
                    x="-78"
                    y="-252"
                    width="156"
                    height="8"
                    rx="1"
                    className={built}
                />
                <path
                    d="M-76 -1.500h28M48 -1.500h28"
                    className="s-lift-site-foot"
                />
            </g>
        </>
    );
}

/**
 * The five loads, each drawn hanging from 0,0, which is the bowl of the
 * hook. Its slings are drawn apart, to be let go when it is set down.
 */
function Loads() {
    return (
        <>
            {/* A rooftop chiller. */}
            <g {...part('load-0')}>
                <g {...part('sling-0')}>
                    <path d="M0 0L-30 26M0 0L30 26" className={sling} />
                </g>
                <path
                    d="M-24 26v-3.500h12V26M-6 26v-3.500H6V26M12 26v-3.500h12V26"
                    className={body}
                />
                <rect
                    x="-34"
                    y="26"
                    width="68"
                    height="36"
                    rx="2"
                    className={body}
                />
                <path
                    d="M-29 31v26M-25 31v26M-21 31v26M-17 31v26M-13 31v26M-9 31v26M-5 31v26M-1 31v26M3 31v26M7 31v26"
                    className={fine}
                />
                <rect
                    x="13"
                    y="31"
                    width="16"
                    height="26"
                    rx="1"
                    className={fine}
                />
                <circle cx="25" cy="44" r="1.100" className="fill-coal" />
                <rect
                    x="-36"
                    y="62"
                    width="72"
                    height="4"
                    rx="1"
                    className="fill-coal"
                />
            </g>

            {/* A steel roof truss. */}
            <g {...part('load-1')}>
                <g {...part('sling-1')}>
                    <path d="M0 0L-33 44M0 0L33 44" className={sling} />
                </g>
                <path
                    d="M-66 60L-44 46.670M-44 60L-22 41.330M-22 60L0 36L22 60M22 41.330L44 60M44 46.670L66 60M-44 46.670V60M-22 41.330V60M0 36V60M22 41.330V60M44 46.670V60"
                    className="s-lift-web"
                />
                <path d="M-66 52V60H66V52L0 36Z" className="s-lift-chord" />
            </g>

            {/* A precast bridge beam. */}
            <g {...part('load-2')}>
                <g {...part('sling-2')}>
                    <path
                        d="M0 0L-56 50M0 0L56 50M-59.500 50a3.500 3.500 0 0 1 7 0M52.500 50a3.500 3.500 0 0 1 7 0"
                        className={sling}
                    />
                </g>
                <rect
                    x="-88"
                    y="50"
                    width="176"
                    height="18"
                    rx="1"
                    className={body}
                />
                <path
                    d="M-74 54.500H74M-74 63.500H74M-44 54.500v9M0 54.500v9M44 54.500v9"
                    className={fine}
                />
                <path d="M-74 50v18M74 50v18" className={body} />
            </g>

            {/* A process column, lifted upright. */}
            <g {...part('load-3')}>
                <g {...part('sling-3')}>
                    <path d="M0 0V17" className={sling} />
                </g>
                <rect
                    x="-3"
                    y="14"
                    width="6"
                    height="7"
                    rx="1"
                    className="fill-coal"
                />
                <path
                    d="M-19 34C-19 16 19 16 19 34V186H-19Z"
                    className={body}
                />
                <path d="M-19 186L-23 204H23L19 186Z" className={body} />
                <rect
                    x="-25"
                    y="204"
                    width="50"
                    height="3"
                    rx="1"
                    className="fill-coal"
                />
                <path
                    d="M-19 34H19M-19 70H19M-19 118H19M-19 160H19"
                    className={fine}
                />
                <path
                    d="M-33 55v9M-26 55v9M-33 55h14M33 103v9M26 103v9M33 103H19M-33 145v9M-26 145v9M-33 145h14"
                    className={fine}
                />
                <path
                    d="M-34 65h15M34 113H19M-34 155h15"
                    className="s-lift-chord"
                />
                <path d="M19 82h6v6h-6M-19 130h-6v6h6" className={body} />
            </g>

            {/* A reactor vessel, lifted on its side. */}
            <g {...part('load-4')}>
                <g {...part('sling-4')}>
                    <path d="M0 0L-58 60M0 0L58 60" className={sling} />
                </g>
                <path d="M-30 60v-7h10v7M18 60v-7h10v7" className={body} />
                <path
                    d="M-70 60H70C108 60 108 136 70 136H-70C-108 136 -108 60 -70 60Z"
                    className={body}
                />
                <path
                    d="M-70 60V136M-24 60V136M24 60V136M70 60V136"
                    className={fine}
                />
                <path d="M-33 53h16M15 53h16" className="s-lift-chord" />
                <rect
                    x="-62"
                    y="56"
                    width="8"
                    height="5"
                    rx="1"
                    className="fill-coal"
                />
                <rect
                    x="54"
                    y="56"
                    width="8"
                    height="5"
                    rx="1"
                    className="fill-coal"
                />
                <rect
                    x="-10"
                    y="92"
                    width="20"
                    height="11"
                    rx="1"
                    className={fine}
                />
            </g>
        </>
    );
}

/**
 * What we lift. A mobile crane that the scroll works: the drawing stays
 * on screen while the page is scrolled past it, and the scroll is its
 * clock. The crane drives in, sets its outriggers and raises its boom;
 * then, class by class from 50 to 1,000 tonnes, it brings its hook down
 * to a load, takes the weight, hoists it and sets it down in its place,
 * and grows into the next class: the boom telescopes, counterweight and
 * axles are added. Scrolling back runs it all backwards. The classes
 * under the drawing are buttons that scroll to each one.
 *
 * Every moment is worked out from the scroll alone, in `pose`, and drawn
 * by `figure`; the loop below only eases towards where the scroll is and
 * lets the hook swing. It runs while the drawing is on screen and moving.
 *
 * Where the drawing is not pinned (reduced motion, or a screen too short
 * to hold it), the crane stands still with its load set down, and the
 * buttons show each class at once. The styles, and the rule for when it
 * is pinned, are under "What we lift" in site.css.
 */
export function Lifts() {
    const { t, href, isRtl } = useLocale();
    const copy = t.lifts;
    const root = useRef<HTMLElement>(null);
    const choose = useRef<((load: number) => void) | null>(null);
    const [active, setActive] = useState(0);
    const [step, setStep] = useState(4);

    useEffect(() => {
        const el = root.current;
        const track = el?.querySelector<HTMLElement>('.s-lift-track');
        const pin = el?.querySelector<HTMLElement>('.s-lift-pin');
        const stage = el?.querySelector<HTMLElement>('.s-lift-scene');

        if (!el || !track || !pin || !stage) {
            return;
        }

        const nodes = new Map<string, Element>();
        const labels = new Map<string, HTMLElement>();
        const written = new Map<string, string>();
        const bars = Array.from(
            el.querySelectorAll<HTMLElement>('.s-lift-seg'),
        );

        el.querySelectorAll('[data-p]').forEach((node) =>
            nodes.set(node.getAttribute('data-p') ?? '', node),
        );
        el.querySelectorAll<HTMLElement>('[data-m]').forEach((node) =>
            labels.set(node.dataset.m ?? '', node),
        );

        // How wide the drawing is on the page, and the load reading on it.
        let across = stage.clientWidth;
        let ratio = across / VIEW;
        let wide = 0;
        // Whether the drawing is pinned, and where under the header.
        let pinned = false;
        let top = 0;
        // Where the scroll is, and where the drawing has got to.
        let target = 0;
        let coming = 1;
        let shown = 0;
        let arrived = 1;
        let fresh = true;
        // The class shown where the drawing is not pinned.
        let picked = 0;
        let onScreen = false;
        let frame = 0;
        let before = 0;
        let swing = 0;
        let swingSpeed = 0;
        let headX = Number.NaN;
        let headSpeed = 0;
        let flow = 0;

        const write = (key: string, node: Element, value: string) => {
            if (written.get(key) !== value) {
                written.set(key, value);
                node.setAttribute(key.slice(key.indexOf('.') + 1), value);
            }
        };

        /** Puts the drawing, its labels and the bars where they now are. */
        const paint = (scene: Scene, progress: number) => {
            const drawn = figure(scene);

            for (const [name, attrs] of Object.entries(drawn.parts)) {
                const node = nodes.get(name);

                if (node) {
                    for (const [attr, value] of Object.entries(attrs)) {
                        write(`${name}.${attr}`, node, String(value));
                    }
                }
            }

            const tonnes = labels.get('tonnes');
            const weight = labels.get('kilos');

            if (tonnes && tonnes.textContent !== String(drawn.tonnes)) {
                tonnes.textContent = String(drawn.tonnes);
            }

            if (weight && weight.textContent !== String(drawn.weight)) {
                weight.textContent = String(drawn.weight);
                wide = 0;
            }

            for (const [name, [x, y, solidity]] of Object.entries(
                drawn.marks,
            )) {
                const node = labels.get(name);

                if (node) {
                    let left = (isRtl ? VIEW - x : x) * ratio;

                    if (name === 'weight') {
                        // On a narrow drawing the hook of the big cranes
                        // is near the edge: the reading stays inside it.
                        wide ||= node.offsetWidth;
                        left = isRtl
                            ? Math.max(left, wide + 4)
                            : Math.min(left, across - wide - 4);
                    }

                    node.style.transform = `translate(${left.toFixed(1)}px, ${(y * ratio).toFixed(1)}px)`;
                    node.style.opacity = solidity.toFixed(2);
                }
            }

            bars.forEach((bar, index) => {
                const done = clamp(progress - index, 0, 1).toFixed(3);

                if (written.get(`bar-${index}`) !== done) {
                    written.set(`bar-${index}`, done);
                    bar.style.setProperty('--p', done);
                }
            });

            setActive(scene.active);
            setStep(scene.step);

            return drawn;
        };

        /** Reads off how far the page has been scrolled past the drawing. */
        const measure = () => {
            const box = track.getBoundingClientRect();
            const run = box.height - pin.offsetHeight;

            pinned = getComputedStyle(pin).position === 'sticky' && run > 0;

            if (!pinned) {
                return;
            }

            const arrival = (run * ARRIVAL) / (ARRIVAL + COUNT);
            const lead = Math.min(window.innerHeight * 0.3, 320);
            const scrolled = top - box.top;

            coming = clamp((scrolled + lead) / (lead + arrival), 0, 1);
            target =
                clamp((scrolled - arrival) / (run - arrival), 0, 1) * COUNT;

            if (fresh) {
                // Wherever the page opens, the drawing starts there.
                fresh = false;
                shown = target;
                arrived = coming;
            }
        };

        /** The hook hangs on its rope: it lags the boom head and the
            scroll, then settles. */
        const sway = (drawnHead: number, speed: number, dt: number) => {
            const headNow = Number.isNaN(headX) ? 0 : (drawnHead - headX) / dt;
            const push = clamp((headNow - headSpeed) / dt, -500, 500);
            const jolt = clamp((speed - flow) / dt, -14, 14);

            headX = drawnHead;
            headSpeed = headNow;
            flow = speed;
            swingSpeed +=
                (-4.84 * swing -
                    1.7 * swingSpeed -
                    push / 1500 -
                    jolt * 0.045) *
                dt;
            swing = clamp(swing + swingSpeed * dt, -0.05, 0.05);
        };

        const tick = (now: number) => {
            const dt = clamp((now - before) / 1000, 0.001, 0.05);
            const ease = 1 - Math.exp(-dt * 9);
            const last = shown;

            before = now;
            shown += (target - shown) * ease;
            arrived += (coming - arrived) * ease;

            if (Math.abs(target - shown) < 0.0004) {
                shown = target;
            }

            if (Math.abs(coming - arrived) < 0.0004) {
                arrived = coming;
            }

            const scene = pose(shown, arrived);

            scene.swing = swing;
            sway(paint(scene, shown).headX, (shown - last) / dt, dt);

            const moving =
                shown !== target ||
                arrived !== coming ||
                Math.abs(swing) > 0.0005 ||
                Math.abs(swingSpeed) > 0.002;

            frame = onScreen && moving ? requestAnimationFrame(tick) : 0;
        };

        const wake = () => {
            if (!frame && onScreen && pinned) {
                before = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        const onScroll = () => {
            measure();
            wake();
        };

        /** Works out afresh how the drawing is laid out, and redraws it. */
        const layout = () => {
            top = Number.parseFloat(getComputedStyle(pin).top) || 0;
            across = stage.clientWidth;
            ratio = across / VIEW;
            wide = 0;
            measure();

            if (!pinned) {
                cancelAnimationFrame(frame);
                frame = 0;
                paint(settled(picked), picked + 1);
            } else if (!frame) {
                const scene = pose(shown, arrived);

                scene.swing = swing;
                paint(scene, shown);
                wake();
            }
        };

        choose.current = (load) => {
            measure();

            if (!pinned) {
                picked = load;
                paint(settled(load), load + 1);

                return;
            }

            // The point in the scroll where this class's lift is done.
            const run = track.offsetHeight - pin.offsetHeight;
            const arrival = (run * ARRIVAL) / (ARRIVAL + COUNT);
            const from = track.getBoundingClientRect().top + window.scrollY;

            window.scrollTo({
                top:
                    from -
                    top +
                    arrival +
                    ((run - arrival) * (load + 0.95)) / COUNT,
                behavior: 'smooth',
            });
        };

        const sized = new ResizeObserver(layout);
        const watch = new IntersectionObserver(([entry]) => {
            onScreen = entry.isIntersecting;
            wake();
        });

        sized.observe(stage);
        sized.observe(track);
        watch.observe(track);
        window.addEventListener('scroll', onScroll, { passive: true });
        layout();

        return () => {
            cancelAnimationFrame(frame);
            sized.disconnect();
            watch.disconnect();
            window.removeEventListener('scroll', onScroll);
            choose.current = null;
        };
    }, [isRtl]);

    return (
        <section
            ref={root}
            id="lifts"
            className="s-lift"
            aria-labelledby="lifts-title"
        >
            <div className="s-wrap">
                <header className="s-lift-head" data-reveal>
                    <p className="s-eyebrow">{copy.label}</p>
                    <h2
                        id="lifts-title"
                        className="s-display s-h2 s-lift-title"
                    >
                        {headingText(copy.lines)}
                    </h2>
                    <p className="s-lead s-lift-intro">{copy.intro}</p>
                    <p className="s-muted s-lift-hint">
                        <ArrowDown aria-hidden="true" />
                        {copy.hint}
                    </p>
                </header>
            </div>

            <div className="s-lift-track">
                <div className="s-lift-pin">
                    <div className="s-wrap">
                        <div className="s-lift-board">
                            <div className="s-lift-words">
                                <p className="s-lift-figure">
                                    <span>{copy.scale}</span>
                                    <b className="s-num">
                                        <bdi data-m="tonnes">{TONNES[0]}</bdi>
                                        <small>{copy.unit}</small>
                                    </b>
                                </p>

                                {/* Every class is laid out in the same
                                    place, so the words keep one height;
                                    only one is shown. */}
                                <div className="s-lift-panels">
                                    {copy.classes.map((item, index) => (
                                        <div
                                            key={item.title}
                                            className={cn(
                                                's-lift-panel',
                                                index === active && 'is-on',
                                            )}
                                            aria-hidden={index !== active}
                                        >
                                            <h3 className="s-lift-class">
                                                {item.title}
                                            </h3>

                                            <p className="s-lift-kicker">
                                                {copy.hook}
                                            </p>
                                            <p className="s-lift-example">
                                                {item.example}
                                                <bdi className="s-num">
                                                    {LOADS[index].weight}{' '}
                                                    {copy.unit}
                                                </bdi>
                                            </p>
                                            <p className="s-muted s-lift-where">
                                                {item.where}
                                            </p>

                                            <div className="s-lift-also">
                                                <p className="s-lift-kicker">
                                                    {copy.also}
                                                </p>
                                                <ul className="s-lift-list">
                                                    {item.also.map((also) => (
                                                        <li key={also}>
                                                            <Check aria-hidden="true" />
                                                            {also}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    href={`${href('/quote')}?equipment=mobile-cranes`}
                                    className="s-btn s-btn-dark s-lift-cta"
                                >
                                    {copy.cta.replace(
                                        '{n}',
                                        String(TONNES[active]),
                                    )}
                                    <ButtonArrow />
                                </Link>
                            </div>

                            <div className="s-lift-view">
                                <div className="s-lift-sky">
                                    <div className="s-lift-scene">
                                        <svg
                                            viewBox={`0 0 ${VIEW} ${VIEW}`}
                                            className="s-lift-svg"
                                            aria-hidden="true"
                                            focusable="false"
                                        >
                                            <defs>
                                                <linearGradient
                                                    id="lift-boom"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0"
                                                        stopColor="#ffd84f"
                                                    />
                                                    <stop
                                                        offset="0.42"
                                                        stopColor="#f5b800"
                                                    />
                                                    <stop
                                                        offset="1"
                                                        stopColor="#cf9a00"
                                                    />
                                                </linearGradient>
                                                <linearGradient
                                                    id="lift-ground"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0"
                                                        stopColor="#1f2428"
                                                        stopOpacity="0.1"
                                                    />
                                                    <stop
                                                        offset="1"
                                                        stopColor="#1f2428"
                                                        stopOpacity="0"
                                                    />
                                                </linearGradient>
                                                <pattern
                                                    id="lift-hazard"
                                                    width="5"
                                                    height="5"
                                                    patternUnits="userSpaceOnUse"
                                                    patternTransform="rotate(-45)"
                                                >
                                                    <rect
                                                        width="5"
                                                        height="5"
                                                        fill="#f5b800"
                                                    />
                                                    <rect
                                                        width="2.5"
                                                        height="5"
                                                        fill="#1f2428"
                                                    />
                                                </pattern>
                                                <marker
                                                    id="lift-tick"
                                                    markerWidth="2"
                                                    markerHeight="11"
                                                    refX="1"
                                                    refY="5.5"
                                                    orient="auto"
                                                    markerUnits="userSpaceOnUse"
                                                >
                                                    <path
                                                        d="M1 0V11"
                                                        stroke="#5b6472"
                                                    />
                                                </marker>
                                            </defs>

                                            {/* Far rooftops, which slide by as
                                            the page is scrolled, and the
                                            ground, which runs on past the
                                            drawing's edges. */}
                                            <path
                                                {...part('far')}
                                                d={SKYLINE}
                                                className="s-lift-far"
                                            />
                                            <rect
                                                x="-2400"
                                                y={GROUND}
                                                width="5400"
                                                height="80"
                                                fill="url(#lift-ground)"
                                            />
                                            <path
                                                d={`M-2400 ${GROUND}H3000`}
                                                stroke="#1f2428"
                                                strokeOpacity="0.5"
                                                strokeWidth="1.4"
                                            />

                                            <g {...part('cam')}>
                                                <Sites />

                                                <ellipse
                                                    {...part('shade')}
                                                    cy={GROUND + 2}
                                                    ry="5"
                                                    className="fill-coal"
                                                    opacity="0.13"
                                                />
                                                {LOADS.map((_, load) => (
                                                    <ellipse
                                                        key={load}
                                                        {...part(
                                                            `drop-${load}`,
                                                        )}
                                                        cy={GROUND + 2}
                                                        ry="4"
                                                        className="fill-coal"
                                                    />
                                                ))}

                                                {/* The two measures that decide a
                                            lift. */}
                                                <line
                                                    {...part('radius')}
                                                    y1={GROUND + 26}
                                                    y2={GROUND + 26}
                                                    className="s-lift-dim"
                                                />
                                                <line
                                                    {...part('height')}
                                                    y1={GROUND}
                                                    className="s-lift-dim"
                                                />

                                                <Crane flip={isRtl} />

                                                <line
                                                    {...part('fall-a')}
                                                    className="s-lift-rope"
                                                />
                                                <line
                                                    {...part('fall-b')}
                                                    className="s-lift-rope"
                                                />
                                                <g {...part('hook')}>
                                                    <path
                                                        d="M-9 5a9 9 0 0 1 18 0l2 12a3 3 0 0 1-3 3.500H-8a3 3 0 0 1-3-3.500Z"
                                                        className="fill-brand"
                                                        stroke="#1f2428"
                                                        strokeWidth="0.8"
                                                    />
                                                    <rect
                                                        x="-10.600"
                                                        y="15.500"
                                                        width="21.200"
                                                        height="5"
                                                        rx="1.500"
                                                        fill="url(#lift-hazard)"
                                                    />
                                                    <circle
                                                        cy="7"
                                                        r="4.600"
                                                        className="fill-coal"
                                                    />
                                                    <circle
                                                        cy="7"
                                                        r="1.400"
                                                        fill="#c3c8cf"
                                                    />
                                                    <rect
                                                        x="-2"
                                                        y="20"
                                                        width="4"
                                                        height="6"
                                                        className="fill-coal"
                                                    />
                                                    <path
                                                        d="M0 25c0 5 7 5.500 7 11.500c0 4-3 6.500-7 6.500s-7-2.500-7-6"
                                                        fill="none"
                                                        stroke="#1f2428"
                                                        strokeWidth="3.400"
                                                        strokeLinecap="round"
                                                    />
                                                </g>
                                                <Loads />
                                            </g>
                                        </svg>

                                        <p
                                            className="s-lift-mark is-weight"
                                            data-m="weight"
                                        >
                                            <span>{copy.load}</span>
                                            <bdi className="s-num">
                                                <span data-m="kilos">
                                                    {REST.weight}
                                                </span>
                                                &nbsp;{copy.unit}
                                            </bdi>
                                        </p>
                                        <p
                                            className="s-lift-mark"
                                            data-m="radius"
                                        >
                                            {copy.radius}
                                        </p>
                                        <p
                                            className="s-lift-mark is-beside"
                                            data-m="height"
                                        >
                                            {copy.height}
                                        </p>
                                    </div>
                                </div>

                                {/* The step of the lift the scroll is on. */}
                                <p className="s-lift-status" aria-hidden="true">
                                    <span className="s-lift-dots">
                                        {[1, 2, 3, 4].map((dot) => (
                                            <i
                                                key={dot}
                                                className={cn(
                                                    dot <= step && 'is-on',
                                                )}
                                            />
                                        ))}
                                    </span>
                                    <span key={step} className="s-lift-step">
                                        {copy.steps[step]}
                                    </span>
                                </p>
                            </div>

                            <div className="s-lift-rail">
                                {TONNES.map((tonnes, index) => (
                                    <button
                                        key={tonnes}
                                        type="button"
                                        className={cn(
                                            's-lift-seg',
                                            index === active && 'is-on',
                                        )}
                                        style={
                                            {
                                                '--p': index === 0 ? 1 : 0,
                                            } as CSSProperties
                                        }
                                        aria-pressed={index === active}
                                        aria-label={`${tonnes} ${copy.unit}: ${copy.classes[index].title}`}
                                        onClick={() => choose.current?.(index)}
                                    >
                                        <span>
                                            <bdi className="s-num">
                                                {tonnes}
                                            </bdi>
                                            <small>{copy.unit}</small>
                                        </span>
                                        <i aria-hidden="true" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="s-wrap">
                <p className="s-muted s-lift-note" data-reveal>
                    {copy.note}{' '}
                    <a href="#estimator" className="s-arrow-link">
                        {copy.noteLink}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </a>
                </p>
            </div>
        </section>
    );
}
