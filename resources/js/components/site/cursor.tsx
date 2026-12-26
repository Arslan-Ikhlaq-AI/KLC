import { useEffect, useRef } from 'react';
import { HOOK_SHAPE } from '@/components/site/hook';

/* The shapes are drawn in a square 100 units a side, about its middle. */

/** A point on a circle round the middle of the drawing. */
function point(radius: number, angle: number) {
    return `${(50 + radius * Math.cos(angle)).toFixed(2)} ${(50 + radius * Math.sin(angle)).toFixed(2)}`;
}

/** A round hole, cut out of whatever it is drawn after. */
function hole(radius: number) {
    return `M${50 - radius} 50a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0Z`;
}

/** A gear wheel: flat-topped teeth round a rim, bored through the middle. */
function gear(teeth: number, tip: number, root: number, bore: number) {
    const pitch = (Math.PI * 2) / teeth;
    const outline = Array.from({ length: teeth }, (_, n) => {
        const at = n * pitch;

        return [
            point(root, at - pitch * 0.3),
            point(tip, at - pitch * 0.16),
            point(tip, at + pitch * 0.16),
            point(root, at + pitch * 0.3),
        ].join('L');
    }).join('L');

    return `M${outline}Z${hole(bore)}`;
}

/** A hexagon nut with its threaded hole. */
function nut(radius: number, bore: number) {
    const outline = Array.from({ length: 6 }, (_, n) =>
        point(radius, (n * Math.PI) / 3),
    ).join('L');

    return `M${outline}Z${hole(bore)}`;
}

/** A steel beam seen end on. */
const BEAM = 'M12 10H88V27H59V73H88V90H12V73H41V27H12Z';

/**
 * What the pointer turns into over a card. `turns` shapes keep rotating
 * slowly while they are shown.
 */
const SHAPES: { d: string; transform?: string; turns?: boolean }[] = [
    { d: gear(9, 47, 37, 15), turns: true },
    {
        d: HOOK_SHAPE,
        transform: 'translate(50 50) scale(1.12) translate(-61.5 -161)',
    },
    { d: nut(46, 20), turns: true },
    { d: BEAM },
];

/** Anything the pointer can press. */
const PRESSABLE =
    'a[href], button:not(:disabled), [role="button"], summary, [data-cursor]';
/** Cards with a picture: here the pointer becomes one of the shapes. */
const CARDS = '.s-tcard, .s-tile, [data-cursor="shape"]';
/** Places to type or pick, where the follower would only be in the way. */
const FIELDS = 'input, textarea, select, [contenteditable="true"]';

/** How long the follower takes to catch the pointer, in milliseconds. */
const LAG = 75;

/**
 * What the pointer is over: the brand yellow, a dark surface or a light
 * one. A button is judged by its own colour, a plain link by the section
 * it sits in.
 */
function surface(el: Element): 'brand' | 'dark' | 'light' {
    const [red, green, blue, alpha = 1] = (
        getComputedStyle(el).backgroundColor.match(/[\d.]+/g) ?? []
    ).map(Number);

    if (alpha > 0.5) {
        if (red > 215 && green > 150 && green < 225 && blue < 110) {
            return 'brand';
        }

        return red * 0.2126 + green * 0.7152 + blue * 0.0722 < 110
            ? 'dark'
            : 'light';
    }

    return el.closest('.s-on-dark') ? 'dark' : 'light';
}

/**
 * A companion to the mouse pointer, after the one on 200pct.com: a small
 * lamp that trails the pointer, swells into a see-through yellow disc over
 * anything that can be pressed (a yellow ring on dark surfaces, so the
 * words under it stay readable), and over a picture card becomes a piece
 * of the trade: a gear, a hook, a nut, a beam, a different one each time.
 *
 * It is only for a mouse. Touch screens, and visitors who ask for reduced
 * motion, do not get it.
 */
export function Cursor() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;

        if (
            !el ||
            !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const shapes = Array.from(el.querySelectorAll('.s-cursor-shape'));
        const aim = { x: 0, y: 0 };
        const at = { x: 0, y: 0 };
        let frame = 0;
        let last = 0;
        let live = false;
        let over: Element | null = null;
        let card: Element | null = null;
        let picked = -1;

        const place = () => {
            el.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
        };

        const tick = (now: number) => {
            const ease = 1 - Math.exp(-Math.min(64, now - last) / LAG);

            last = now;
            frame = 0;
            at.x += (aim.x - at.x) * ease;
            at.y += (aim.y - at.y) * ease;

            if (Math.abs(aim.x - at.x) + Math.abs(aim.y - at.y) < 0.2) {
                at.x = aim.x;
                at.y = aim.y;
                place();

                return;
            }

            place();
            frame = requestAnimationFrame(tick);
        };

        const chase = () => {
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        /** Sets the follower's form for whatever is under the pointer. */
        const read = (target: Element | null) => {
            if (target === over) {
                return;
            }

            over = target;

            const field = target?.closest(FIELDS);
            const hit = field ? null : (target?.closest(PRESSABLE) ?? null);
            const onCard = hit?.matches(CARDS) ? hit : null;

            // A different shape for each card the pointer comes to.
            if (onCard && onCard !== card) {
                picked = (picked + 1) % shapes.length;
                shapes.forEach((shape, n) =>
                    shape.classList.toggle('is-picked', n === picked),
                );
            }

            const tone = hit && !onCard ? surface(hit) : 'light';

            card = onCard;
            el.classList.toggle('is-away', Boolean(field));
            el.classList.toggle('is-link', Boolean(hit) && !onCard);
            el.classList.toggle('is-shape', Boolean(onCard));
            el.classList.toggle('is-on-brand', tone === 'brand');
            el.classList.toggle('is-on-dark', tone === 'dark');
        };

        const move = (event: PointerEvent) => {
            if (event.pointerType !== 'mouse') {
                return;
            }

            aim.x = event.clientX;
            aim.y = event.clientY;

            // It appears where the pointer is, not flying in from a corner.
            if (!live) {
                live = true;
                at.x = aim.x;
                at.y = aim.y;
                place();
                el.classList.add('is-live');
            }

            read(event.target instanceof Element ? event.target : null);
            chase();
        };

        // Scrolling slides the page under a pointer that has not moved.
        let scrolled = 0;
        const reread = () => {
            scrolled = 0;

            if (live) {
                read(document.elementFromPoint(aim.x, aim.y));
            }
        };
        const scroll = () => {
            if (!scrolled) {
                scrolled = requestAnimationFrame(reread);
            }
        };

        const leave = () => {
            live = false;
            over = null;
            el.classList.remove('is-live', 'is-down');
        };
        const press = () => el.classList.add('is-down');
        const release = () => el.classList.remove('is-down');
        const page = document.documentElement;

        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('pointerdown', press, { passive: true });
        window.addEventListener('pointerup', release, { passive: true });
        window.addEventListener('scroll', scroll, { passive: true });
        window.addEventListener('blur', leave);
        page.addEventListener('mouseleave', leave);

        return () => {
            cancelAnimationFrame(frame);
            cancelAnimationFrame(scrolled);
            window.removeEventListener('pointermove', move);
            window.removeEventListener('pointerdown', press);
            window.removeEventListener('pointerup', release);
            window.removeEventListener('scroll', scroll);
            window.removeEventListener('blur', leave);
            page.removeEventListener('mouseleave', leave);
            el.className = 's-cursor';
        };
    }, []);

    return (
        <div ref={ref} className="s-cursor" aria-hidden="true">
            <span className="s-cursor-dot" />
            <span className="s-cursor-disc" />
            {SHAPES.map((shape, n) => (
                <svg
                    key={n}
                    className="s-cursor-shape"
                    viewBox="0 0 100 100"
                    focusable="false"
                >
                    <path
                        d={shape.d}
                        transform={shape.transform}
                        fillRule="evenodd"
                        className={shape.turns ? 'is-turning' : undefined}
                    />
                </svg>
            ))}
        </div>
    );
}
