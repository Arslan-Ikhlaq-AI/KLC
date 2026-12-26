import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { scrollProgress, useScrollFrame } from '@/components/site/chrome';

/* The drawing is 92 units wide and 204 tall. These are its fixed points. */

/** The sheave's axle. */
const AXLE = { x: 60, y: 44 };
/** How far from the axle the rope sits in the sheave's groove. */
const GROOVE = 35.5;
/** Where the hook turns on its swivel. */
const SWIVEL = { x: 60, y: 110 };
/** Width of the drawing, in its own units. */
const DRAWN = 92;

/** The painted side plate: round at the axle, widening to a rounded foot. */
const PLATE =
    'M40.27 36.82A21 21 0 0 1 79.73 36.82L89 62.3V92A14 14 0 0 1 75 106H45A14 14 0 0 1 31 92V62.3Z';
/** The foot of the plate, which carries the hazard stripes. */
const PLATE_FOOT =
    'M31.33 95H88.67A14 14 0 0 1 75 106H45A14 14 0 0 1 31.33 95Z';
/** The forged hook, from its shank down round the bowl to the tip. */
export const HOOK_SHAPE =
    'M52 121H68V134C68 142 90 147 90 169C90 188 77 201 60 201C45 201 33 190 33 171C33 164 34 158 37 153Q40.5 149 44 154C45.5 158 46 163 46 169C46 177 52 183 60 183C68 183 74 177 74 169C74 156 52 151 52 134Z';
/** A line down the middle of the hook, for the light that rounds it. */
const HOOK_CORE =
    'M60 121V134C60 146 82 150 82 169C82 183 72 192 60 192C48 192 39.5 183 39.5 170C39.5 163 40 158 40.5 153';

/** Points evenly spaced on a circle round the axle. */
function around(radius: number, count: number, startDeg = 0) {
    return Array.from({ length: count }, (_, n) => {
        const angle = ((startDeg + (n * 360) / count) * Math.PI) / 180;

        return {
            x: Math.round((AXLE.x + radius * Math.cos(angle)) * 100) / 100,
            y: Math.round((AXLE.y + radius * Math.sin(angle)) * 100) / 100,
        };
    });
}

/** A six-sided bolt head, as the points of a polygon. */
function hexagon(x: number, y: number, radius: number, turnDeg: number) {
    return Array.from({ length: 6 }, (_, n) => {
        const angle = ((turnDeg + n * 60) * Math.PI) / 180;

        return `${(x + radius * Math.cos(angle)).toFixed(2)},${(y + radius * Math.sin(angle)).toFixed(2)}`;
    }).join(' ');
}

const SHEAVE_HOLES = around(26.5, 6);
/** Ribs cast into the sheave's web, between the holes. */
const SHEAVE_RIBS = around(22.5, 6, 30).map((from, n) => {
    const to = around(30.8, 6, 30)[n];

    return `M${from.x} ${from.y}L${to.x} ${to.y}`;
});
/** Bolts round the axle and at the shoulders, no two turned alike. */
const PLATE_BOLTS = [
    ...around(15.2, 6, 30),
    { x: 36.4, y: 68 },
    { x: 83.6, y: 68 },
].map((at, n) => ({ ...at, head: hexagon(at.x, at.y, 1.95, (n * 23) % 60) }));
/** The nut on the hook's shank, with its corners taken off. */
const NUT = 'M46.2 113.4H73.8L75 114.6V120.4L73.8 121.6H46.2L45 120.4V114.6Z';

/** Where the top of the block rides when the page is at its top: on a
 *  short rope, level with the header. */
const TOP = 36;

/** The block's travel on screen, for a block of the given height. */
function travelFor(blockHeight: number) {
    const clear = Math.max(120, window.innerHeight * 0.14);
    const bottom = Math.max(TOP, window.innerHeight - blockHeight - clear);

    return bottom - TOP;
}

function clamp(value: number, low: number, high: number) {
    return Math.min(high, Math.max(low, value));
}

/**
 * The hook block. It hangs on its ropes from the top of the page and
 * lowers as the page is scrolled, with its sheave turning as the rope
 * pays out. It can also be taken hold of: dragging it down or up scrolls
 * the page, and it swings back on its ropes when let go.
 */
export function Hook() {
    const { url } = usePage();
    const root = useRef<HTMLDivElement>(null);
    const drop = useRef<HTMLDivElement>(null);
    const swing = useRef<HTMLDivElement>(null);
    const block = useRef<HTMLDivElement>(null);
    const hook = useRef<SVGGElement>(null);
    const holes = useRef<SVGGElement>(null);
    const holeRims = useRef<SVGGElement>(null);
    const place = useRef<() => void>(() => {});

    useScrollFrame(() => place.current(), url);

    useEffect(() => {
        const rootEl = root.current;
        const dropEl = drop.current;
        const swingEl = swing.current;
        const blockEl = block.current;
        const hookEl = hook.current;
        const holesEl = holes.current;
        const rimsEl = holeRims.current;

        if (
            !rootEl ||
            !dropEl ||
            !swingEl ||
            !blockEl ||
            !hookEl ||
            !holesEl ||
            !rimsEl
        ) {
            return;
        }

        const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

        // Where the block is: px from the top of the screen.
        let y = TOP;
        // Rope out, from the boom head above the screen down to the block.
        let rope = TOP + window.innerHeight * 0.6;
        // When the block last moved, and how fast (px a second).
        let movedAt = 0;
        let speed = 0;
        let drift = 0;
        // The swing of the block on its ropes, and of the hook on its swivel.
        let angle = 0;
        let spin = 0;
        let tilt = 0;
        let tiltSpin = 0;
        // The hand on the block, while it is held.
        let held: { id: number; grip: number; x: number } | null = null;
        let lean = 0;
        let frame = 0;
        let last = 0;

        const pose = () => {
            swingEl.style.transform = angle ? `rotate(${angle}rad)` : '';
            hookEl.setAttribute(
                'transform',
                `rotate(${(tilt * 180) / Math.PI} ${SWIVEL.x} ${SWIVEL.y})`,
            );
        };

        const tick = (now: number) => {
            const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
            const moving = now - movedAt < 100;

            last = now;
            drift += ((moving ? speed : 0) - drift) * Math.min(1, dt * 6);

            // Held, the block follows the hand. Let go, it trails a little
            // behind its own travel and then hangs straight.
            const pull = held ? lean : clamp(drift * 0.05, -10, 10);
            const stiffness = held ? 90 : 4450 / rope;
            const damping = held ? 16 : 1.2;
            const before = spin;

            // Turning clockwise about the boom head carries the block to
            // the left, so a pull to the right is a turn the other way.
            spin += ((-pull / rope - angle) * stiffness - spin * damping) * dt;
            angle += spin * dt;

            // The hook lags behind the block's sideways moves.
            const shove = ((spin - before) / dt) * rope;

            tiltSpin += (-tilt * 42 - tiltSpin * 3.2 - shove / 160) * dt;
            tilt = clamp(tilt + tiltSpin * dt, -0.17, 0.17);

            const still =
                !held &&
                !moving &&
                Math.abs(drift) < 0.5 &&
                Math.abs(angle) * rope < 0.05 &&
                Math.abs(spin) * rope < 0.5 &&
                Math.abs(tilt) < 0.0005 &&
                Math.abs(tiltSpin) < 0.005;

            if (still) {
                angle = spin = tilt = tiltSpin = drift = 0;
                frame = 0;
            } else {
                frame = requestAnimationFrame(tick);
            }

            pose();
        };

        const wake = () => {
            if (!frame && !calm.matches) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        const update = () => {
            const height = blockEl.offsetHeight;

            // Hidden on narrow screens.
            if (!height) {
                return;
            }

            const next = TOP + scrollProgress() * travelFor(height);
            const now = performance.now();

            if (next !== y) {
                const gap = now - movedAt;

                speed = gap < 120 ? ((next - y) / Math.max(gap, 4)) * 1000 : 0;
                movedAt = now;
                y = next;
                wake();
            }

            rope = y + window.innerHeight * 0.6;
            dropEl.style.transform = `translate3d(0, ${y}px, 0)`;
            dropEl.style.setProperty('--hk-pivot', `${-rope}px`);
            // The strands of the rope run as it pays out (see .s-hook-rope).
            dropEl.style.setProperty('--hk-pay', `${(y - TOP).toFixed(1)}px`);

            // Rope paid out turns the sheave. The line is reeved in four
            // parts, so the lead sheave turns three times as fast.
            const unit = blockEl.offsetWidth / DRAWN;
            const turn = (-3 * (y - TOP) * 180) / (GROOVE * unit * Math.PI);
            const rotate = `rotate(${turn.toFixed(2)} ${AXLE.x} ${AXLE.y})`;

            holesEl.setAttribute('transform', rotate);
            rimsEl.setAttribute('transform', rotate);
        };

        const grab = (event: PointerEvent) => {
            if (event.button !== 0 || held) {
                return;
            }

            event.preventDefault();
            blockEl.setPointerCapture(event.pointerId);
            held = {
                id: event.pointerId,
                grip: event.clientY - y,
                x: event.clientX,
            };
            lean = 0;
            rootEl.classList.add('is-held');
            wake();
        };

        const haul = (event: PointerEvent) => {
            if (!held || event.pointerId !== held.id) {
                return;
            }

            const travel = travelFor(blockEl.offsetHeight);
            const room =
                document.documentElement.scrollHeight - window.innerHeight;

            if (travel > 0 && room > 0) {
                const to = clamp(
                    (event.clientY - held.grip - TOP) / travel,
                    0,
                    1,
                );

                // The page is set to scroll smoothly; under the hand it
                // has to keep up exactly.
                window.scrollTo({ top: to * room, behavior: 'instant' });
                update();
            }

            lean = clamp((event.clientX - held.x) * 0.5, -32, 32);
            wake();
        };

        const letGo = (event: PointerEvent) => {
            if (!held || event.pointerId !== held.id) {
                return;
            }

            held = null;
            lean = 0;
            rootEl.classList.remove('is-held');

            if (blockEl.hasPointerCapture(event.pointerId)) {
                blockEl.releasePointerCapture(event.pointerId);
            }

            wake();
        };

        place.current = update;
        update();

        blockEl.addEventListener('pointerdown', grab);
        blockEl.addEventListener('pointermove', haul);
        blockEl.addEventListener('pointerup', letGo);
        blockEl.addEventListener('pointercancel', letGo);
        blockEl.addEventListener('lostpointercapture', letGo);

        return () => {
            cancelAnimationFrame(frame);
            place.current = () => {};
            rootEl.classList.remove('is-held');
            blockEl.removeEventListener('pointerdown', grab);
            blockEl.removeEventListener('pointermove', haul);
            blockEl.removeEventListener('pointerup', letGo);
            blockEl.removeEventListener('pointercancel', letGo);
            blockEl.removeEventListener('lostpointercapture', letGo);
        };
    }, []);

    return (
        <div ref={root} className="s-hook" aria-hidden="true">
            <div
                ref={drop}
                className="s-hook-drop"
                style={{ transform: `translate3d(0, ${TOP}px, 0)` }}
            >
                <div className="s-hook-sway">
                    <div ref={swing} className="s-hook-swing">
                        {/* One rope down each side of the sheave */}
                        <span
                            className="s-hook-rope"
                            style={{ left: '11.41%' }}
                        />
                        <span
                            className="s-hook-rope"
                            style={{ left: '88.59%' }}
                        />
                        <div ref={block} className="s-hook-block">
                            <svg viewBox="14 0 92 204" fill="none">
                                <defs>
                                    <linearGradient
                                        id="hk-paint"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="1"
                                    >
                                        <stop offset="0" stopColor="#ffe98a" />
                                        <stop
                                            offset="0.22"
                                            stopColor="#ffd02a"
                                        />
                                        <stop
                                            offset="0.55"
                                            stopColor="#f8bd06"
                                        />
                                        <stop
                                            offset="0.85"
                                            stopColor="#eeb100"
                                        />
                                        <stop offset="1" stopColor="#d79b00" />
                                    </linearGradient>
                                    <radialGradient
                                        id="hk-boss"
                                        cx="0.36"
                                        cy="0.3"
                                        r="0.9"
                                    >
                                        <stop offset="0" stopColor="#ffe790" />
                                        <stop
                                            offset="0.5"
                                            stopColor="#f5b800"
                                        />
                                        <stop offset="1" stopColor="#b08000" />
                                    </radialGradient>
                                    <linearGradient
                                        id="hk-bevel"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0"
                                            stopColor="#fff"
                                            stopOpacity="0.85"
                                        />
                                        <stop
                                            offset="0.42"
                                            stopColor="#fff"
                                            stopOpacity="0"
                                        />
                                        <stop
                                            offset="0.58"
                                            stopColor="#000"
                                            stopOpacity="0"
                                        />
                                        <stop
                                            offset="1"
                                            stopColor="#000"
                                            stopOpacity="0.45"
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-sheen"
                                        gradientUnits="userSpaceOnUse"
                                        x1="34"
                                        y1="40"
                                        x2="78"
                                        y2="84"
                                    >
                                        <stop
                                            offset="0.3"
                                            stopColor="#fff"
                                            stopOpacity="0"
                                        />
                                        <stop
                                            offset="0.46"
                                            stopColor="#fff"
                                            stopOpacity="0.26"
                                        />
                                        <stop
                                            offset="0.62"
                                            stopColor="#fff"
                                            stopOpacity="0"
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-rim"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="1"
                                    >
                                        <stop offset="0" stopColor="#e6eaee" />
                                        <stop
                                            offset="0.25"
                                            stopColor="#8d969f"
                                        />
                                        <stop
                                            offset="0.5"
                                            stopColor="#3a4047"
                                        />
                                        <stop
                                            offset="0.75"
                                            stopColor="#565e66"
                                        />
                                        <stop offset="1" stopColor="#aab2ba" />
                                    </linearGradient>
                                    <radialGradient
                                        id="hk-web"
                                        cx="0.38"
                                        cy="0.3"
                                        r="0.85"
                                    >
                                        <stop offset="0" stopColor="#4f575f" />
                                        <stop
                                            offset="0.55"
                                            stopColor="#2a2f34"
                                        />
                                        <stop offset="1" stopColor="#131619" />
                                    </radialGradient>
                                    <radialGradient
                                        id="hk-hub"
                                        cx="0.35"
                                        cy="0.3"
                                        r="0.8"
                                    >
                                        <stop offset="0" stopColor="#eef1f3" />
                                        <stop
                                            offset="0.35"
                                            stopColor="#a5adb5"
                                        />
                                        <stop
                                            offset="0.75"
                                            stopColor="#4a5159"
                                        />
                                        <stop offset="1" stopColor="#1d2125" />
                                    </radialGradient>
                                    <linearGradient
                                        id="hk-zinc"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="1"
                                    >
                                        <stop offset="0" stopColor="#e3e7ea" />
                                        <stop
                                            offset="0.5"
                                            stopColor="#8b939b"
                                        />
                                        <stop offset="1" stopColor="#3d444b" />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-bar"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop offset="0" stopColor="#dfe3e7" />
                                        <stop
                                            offset="0.5"
                                            stopColor="#8d959d"
                                        />
                                        <stop offset="1" stopColor="#3e454c" />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-steel"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="0"
                                    >
                                        <stop offset="0" stopColor="#121517" />
                                        <stop
                                            offset="0.18"
                                            stopColor="#3b4249"
                                        />
                                        <stop
                                            offset="0.4"
                                            stopColor="#8f98a0"
                                        />
                                        <stop
                                            offset="0.56"
                                            stopColor="#59616a"
                                        />
                                        <stop
                                            offset="0.82"
                                            stopColor="#23282c"
                                        />
                                        <stop offset="1" stopColor="#0d0f11" />
                                    </linearGradient>
                                    {/* The three faces of the nut that can be seen */}
                                    <linearGradient
                                        id="hk-nut"
                                        x1="0"
                                        y1="0"
                                        x2="1"
                                        y2="0"
                                    >
                                        <stop offset="0" stopColor="#0e1012" />
                                        <stop
                                            offset="0.283"
                                            stopColor="#474e55"
                                        />
                                        <stop
                                            offset="0.283"
                                            stopColor="#7d8790"
                                        />
                                        <stop
                                            offset="0.45"
                                            stopColor="#c6cdd3"
                                        />
                                        <stop
                                            offset="0.717"
                                            stopColor="#7a838c"
                                        />
                                        <stop
                                            offset="0.717"
                                            stopColor="#343a40"
                                        />
                                        <stop offset="1" stopColor="#0b0d0e" />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-nut-shade"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="0"
                                            stopColor="#fff"
                                            stopOpacity="0.32"
                                        />
                                        <stop
                                            offset="0.3"
                                            stopColor="#fff"
                                            stopOpacity="0"
                                        />
                                        <stop
                                            offset="0.62"
                                            stopColor="#000"
                                            stopOpacity="0"
                                        />
                                        <stop
                                            offset="1"
                                            stopColor="#000"
                                            stopOpacity="0.45"
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="hk-forge"
                                        gradientUnits="userSpaceOnUse"
                                        x1="33"
                                        y1="120"
                                        x2="90"
                                        y2="200"
                                    >
                                        <stop offset="0" stopColor="#3a4147" />
                                        <stop
                                            offset="0.5"
                                            stopColor="#262b30"
                                        />
                                        <stop offset="1" stopColor="#111416" />
                                    </linearGradient>
                                    <filter
                                        id="hk-blur-fine"
                                        filterUnits="userSpaceOnUse"
                                        x="0"
                                        y="-10"
                                        width="120"
                                        height="230"
                                    >
                                        <feGaussianBlur stdDeviation="0.6" />
                                    </filter>
                                    <filter
                                        id="hk-blur"
                                        filterUnits="userSpaceOnUse"
                                        x="0"
                                        y="-10"
                                        width="120"
                                        height="230"
                                    >
                                        <feGaussianBlur stdDeviation="2.2" />
                                    </filter>
                                    <clipPath id="hk-plate">
                                        <path d={PLATE} />
                                    </clipPath>
                                    <clipPath id="hk-plate-foot">
                                        <path d={PLATE_FOOT} />
                                    </clipPath>
                                    <clipPath id="hk-hook">
                                        <path d={HOOK_SHAPE} />
                                    </clipPath>
                                    {/* The lightening holes, which turn with the sheave */}
                                    <mask
                                        id="hk-holes"
                                        maskUnits="userSpaceOnUse"
                                        x="20"
                                        y="4"
                                        width="80"
                                        height="80"
                                    >
                                        <rect
                                            x="20"
                                            y="4"
                                            width="80"
                                            height="80"
                                            fill="#fff"
                                        />
                                        <g ref={holes}>
                                            {SHEAVE_HOLES.map((hole) => (
                                                <circle
                                                    key={`${hole.x}-${hole.y}`}
                                                    cx={hole.x}
                                                    cy={hole.y}
                                                    r="4"
                                                    fill="#000"
                                                />
                                            ))}
                                        </g>
                                    </mask>
                                </defs>

                                {/* The sheave: flange, then the web inside it */}
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="34.75"
                                    stroke="url(#hk-rim)"
                                    strokeWidth="6.5"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="38"
                                    stroke="#0d0f11"
                                    strokeWidth="0.5"
                                    opacity="0.8"
                                />
                                {/* Its edge, rubbed bright by the rope */}
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="37.2"
                                    stroke="#fff"
                                    strokeWidth="0.5"
                                    opacity="0.3"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="33"
                                    stroke="#fff"
                                    strokeWidth="0.5"
                                    opacity="0.28"
                                />
                                <g mask="url(#hk-holes)">
                                    <circle
                                        cx={AXLE.x}
                                        cy={AXLE.y}
                                        r="31.7"
                                        fill="url(#hk-web)"
                                    />
                                    <circle
                                        cx={AXLE.x}
                                        cy={AXLE.y}
                                        r="30"
                                        stroke="#000"
                                        strokeWidth="3.4"
                                        opacity="0.4"
                                        filter="url(#hk-blur)"
                                    />
                                    {/* The plate's shadow on the wheel behind it */}
                                    <path
                                        d={PLATE}
                                        transform="translate(0.5 2.6)"
                                        fill="#000"
                                        opacity="0.55"
                                        filter="url(#hk-blur)"
                                    />
                                </g>
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="31.5"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.7"
                                    opacity="0.85"
                                />
                                <g ref={holeRims}>
                                    {SHEAVE_RIBS.map((rib) => (
                                        <g key={rib}>
                                            <path
                                                d={rib}
                                                stroke="#000"
                                                strokeWidth="1.7"
                                                opacity="0.35"
                                            />
                                            <path
                                                d={rib}
                                                stroke="#6c757e"
                                                strokeWidth="0.7"
                                                opacity="0.7"
                                            />
                                        </g>
                                    ))}
                                    {SHEAVE_HOLES.map((hole) => (
                                        <circle
                                            key={`${hole.x}-${hole.y}`}
                                            cx={hole.x}
                                            cy={hole.y}
                                            r="4.3"
                                            stroke="#0a0c0d"
                                            strokeWidth="0.8"
                                            opacity="0.9"
                                        />
                                    ))}
                                </g>
                                {/* Light on the flange */}
                                <path
                                    d="M25.98 31.62A36.2 36.2 0 0 1 69.37 9.03"
                                    stroke="#fff"
                                    strokeWidth="1.1"
                                    strokeLinecap="round"
                                    opacity="0.6"
                                    filter="url(#hk-blur-fine)"
                                />
                                <path
                                    d="M96.01 47.8A36.2 36.2 0 0 1 91.35 62.1"
                                    stroke="#fff"
                                    strokeWidth="0.9"
                                    strokeLinecap="round"
                                    opacity="0.22"
                                    filter="url(#hk-blur-fine)"
                                />

                                {/* Cross-head under the plates */}
                                <rect
                                    x="48"
                                    y="100"
                                    width="24"
                                    height="12"
                                    rx="2"
                                    fill="url(#hk-steel)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.5"
                                />
                                <rect
                                    x="48"
                                    y="105"
                                    width="24"
                                    height="3.6"
                                    fill="#000"
                                    opacity="0.4"
                                />

                                {/* Everything that swings on the swivel */}
                                <g ref={hook}>
                                    {/* Thrust washer, then the nut */}
                                    <rect
                                        x="47.5"
                                        y="110.8"
                                        width="25"
                                        height="2.9"
                                        rx="0.8"
                                        fill="#14171a"
                                    />
                                    <path
                                        d="M48.4 111.5h23.2"
                                        stroke="#fff"
                                        strokeWidth="0.4"
                                        opacity="0.3"
                                    />
                                    <path d={NUT} fill="url(#hk-nut)" />
                                    <path d={NUT} fill="url(#hk-nut-shade)" />
                                    <path
                                        d="M53.5 113.6v7.8M66.5 113.6v7.8"
                                        stroke="#0b0d0e"
                                        strokeWidth="0.4"
                                        opacity="0.6"
                                    />
                                    {/* Safety latch, tucked behind neck and tip */}
                                    <path
                                        d="M54.6 128.6 42.5 152.5"
                                        stroke="#16191c"
                                        strokeWidth="4.2"
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d="M54.6 128.6 42.5 152.5"
                                        stroke="#98a0a8"
                                        strokeWidth="2.6"
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d="M54 128.2 41.9 152.1"
                                        stroke="#e7ebee"
                                        strokeWidth="0.7"
                                        strokeLinecap="round"
                                        opacity="0.7"
                                    />
                                    {/* The hook */}
                                    <path
                                        d={HOOK_SHAPE}
                                        fill="url(#hk-forge)"
                                    />
                                    <g clipPath="url(#hk-hook)">
                                        <path
                                            d={HOOK_CORE}
                                            transform="translate(3 3.4)"
                                            stroke="#050607"
                                            strokeWidth="9"
                                            opacity="0.75"
                                            filter="url(#hk-blur)"
                                        />
                                        <path
                                            d={HOOK_CORE}
                                            transform="translate(-1.6 -1.6)"
                                            stroke="#75808a"
                                            strokeWidth="5.5"
                                            opacity="0.9"
                                            filter="url(#hk-blur)"
                                        />
                                        <path
                                            d={HOOK_CORE}
                                            transform="translate(-3.2 -3)"
                                            stroke="#e3e8ec"
                                            strokeWidth="1.3"
                                            strokeLinecap="round"
                                            opacity="0.6"
                                            filter="url(#hk-blur-fine)"
                                        />
                                        {/* Light thrown back up from below */}
                                        <path
                                            d={HOOK_CORE}
                                            transform="translate(6 6.4)"
                                            stroke="#8793a0"
                                            strokeWidth="1.1"
                                            opacity="0.4"
                                            filter="url(#hk-blur-fine)"
                                        />
                                        {/* Light caught in the bowl */}
                                        <path
                                            d="M49.2 179.8Q53.5 184.3 60 184.3 66.5 184.3 70.8 179.8"
                                            stroke="#d4dae0"
                                            strokeWidth="1.3"
                                            strokeLinecap="round"
                                            opacity="0.5"
                                            filter="url(#hk-blur-fine)"
                                        />
                                    </g>
                                    <path
                                        d={HOOK_SHAPE}
                                        stroke="#090b0c"
                                        strokeWidth="0.5"
                                        strokeLinejoin="round"
                                    />
                                    {/* The clamp that carries the latch */}
                                    <rect
                                        x="51.2"
                                        y="124.4"
                                        width="17.6"
                                        height="5"
                                        rx="1.2"
                                        fill="url(#hk-steel)"
                                        stroke="#0b0d0e"
                                        strokeWidth="0.4"
                                    />
                                    <path
                                        d="M52.2 125.3h15.6"
                                        stroke="#fff"
                                        strokeWidth="0.4"
                                        opacity="0.3"
                                    />
                                    <polygon
                                        points={hexagon(54.6, 126.9, 1.5, 12)}
                                        fill="url(#hk-zinc)"
                                        stroke="#0b0d0e"
                                        strokeWidth="0.3"
                                    />
                                </g>

                                {/* The painted plate, with its thickness showing */}
                                <path
                                    d={PLATE}
                                    transform="translate(1.6 1.4)"
                                    fill="#9c7100"
                                />
                                <path
                                    d={PLATE}
                                    fill="url(#hk-paint)"
                                    stroke="#6b4c00"
                                    strokeWidth="0.5"
                                    strokeLinejoin="round"
                                />
                                <g clipPath="url(#hk-plate)">
                                    <path d={PLATE} fill="url(#hk-sheen)" />
                                    {/* Gloss on new paint, high on the plate */}
                                    <ellipse
                                        cx="49"
                                        cy="35"
                                        rx="11"
                                        ry="7"
                                        fill="#fff"
                                        opacity="0.3"
                                        filter="url(#hk-blur)"
                                    />
                                </g>
                                {/* Hazard stripes round the foot */}
                                <g clipPath="url(#hk-plate-foot)">
                                    {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                                        <path
                                            key={n}
                                            d={`M${24 + n * 11} 108l12-15h5.5l-12 15z`}
                                            fill="#1f2428"
                                        />
                                    ))}
                                </g>
                                <path
                                    d="M31.4 95h57.2"
                                    stroke="#1f2428"
                                    strokeWidth="1.1"
                                />
                                <path
                                    d="M31.6 94h56.8"
                                    stroke="#fff"
                                    strokeWidth="0.6"
                                    opacity="0.35"
                                />
                                {/* The end of the pin that carries the cross-head */}
                                <circle
                                    cx="60.4"
                                    cy="101.2"
                                    r="4.5"
                                    fill="#000"
                                    opacity="0.4"
                                />
                                <circle
                                    cx="60"
                                    cy="100.5"
                                    r="4.1"
                                    fill="url(#hk-hub)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.5"
                                />
                                <circle
                                    cx="60"
                                    cy="100.5"
                                    r="2.1"
                                    stroke="#1f2428"
                                    strokeWidth="0.5"
                                    opacity="0.5"
                                />
                                {/* Light and shade on the plate's edge */}
                                <path
                                    d={PLATE}
                                    stroke="url(#hk-bevel)"
                                    strokeWidth="2.6"
                                    clipPath="url(#hk-plate)"
                                />
                                {/* The owner's name */}
                                <text
                                    x="60"
                                    y="88.6"
                                    textAnchor="middle"
                                    fill="#1f2428"
                                    fontSize="17"
                                    fontWeight="800"
                                    letterSpacing="0.6"
                                    style={{
                                        fontFamily:
                                            "'Urbanist Variable', 'Poppins', sans-serif",
                                        direction: 'ltr',
                                    }}
                                >
                                    KLC
                                </text>
                                {/* Bolts round the axle, and at the shoulders */}
                                {PLATE_BOLTS.map((bolt) => (
                                    <g key={bolt.head}>
                                        <circle
                                            cx={bolt.x + 0.5}
                                            cy={bolt.y + 0.8}
                                            r="2.6"
                                            fill="#2b2000"
                                            opacity="0.42"
                                        />
                                        <circle
                                            cx={bolt.x}
                                            cy={bolt.y}
                                            r="2.5"
                                            fill="#3b4148"
                                            stroke="#15181b"
                                            strokeWidth="0.3"
                                        />
                                        <polygon
                                            points={bolt.head}
                                            fill="url(#hk-zinc)"
                                            stroke="#15181b"
                                            strokeWidth="0.3"
                                        />
                                    </g>
                                ))}
                                {/* Axle end: a raised boss, the pin, and the keeper plate that holds it */}
                                <circle
                                    cx={AXLE.x + 0.5}
                                    cy={AXLE.y + 1}
                                    r="11"
                                    fill="#2b2000"
                                    opacity="0.42"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="10.4"
                                    fill="url(#hk-boss)"
                                    stroke="#7a5600"
                                    strokeWidth="0.4"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="9.9"
                                    stroke="url(#hk-bevel)"
                                    strokeWidth="1"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="6.4"
                                    fill="url(#hk-hub)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.5"
                                />
                                <circle
                                    cx={AXLE.x}
                                    cy={AXLE.y}
                                    r="4.3"
                                    stroke="#000"
                                    strokeWidth="0.35"
                                    opacity="0.3"
                                />
                                <polygon
                                    points={hexagon(
                                        AXLE.x,
                                        AXLE.y - 0.6,
                                        1.5,
                                        0,
                                    )}
                                    fill="#b8922a"
                                    stroke="#4d3900"
                                    strokeWidth="0.3"
                                />
                                <circle
                                    cx={AXLE.x - 0.3}
                                    cy={AXLE.y - 0.9}
                                    r="0.5"
                                    fill="#fff"
                                    opacity="0.6"
                                />
                                <rect
                                    x="52"
                                    y="47.1"
                                    width="16.8"
                                    height="4"
                                    rx="0.8"
                                    fill="#000"
                                    opacity="0.35"
                                />
                                <rect
                                    x="51.6"
                                    y="46.4"
                                    width="16.8"
                                    height="4"
                                    rx="0.8"
                                    fill="url(#hk-bar)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.4"
                                />
                                <polygon
                                    points={hexagon(53.9, 48.4, 1.3, 10)}
                                    fill="url(#hk-zinc)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.3"
                                />
                                <polygon
                                    points={hexagon(66.1, 48.4, 1.3, 40)}
                                    fill="url(#hk-zinc)"
                                    stroke="#0b0d0e"
                                    strokeWidth="0.3"
                                />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
