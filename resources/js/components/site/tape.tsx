import { Fragment, useEffect, useRef } from 'react';
import { useLocale } from '@/site/i18n';

/** How far the tape travels for every pixel the page is scrolled. */
const PACE = 0.9;
/** How long the tape takes to catch up with the scroll, in milliseconds. */
const GLIDE = 150;
/** Enough copies of the lettering to cross the widest screen. */
const COPIES = 6;

/** A remainder that stays positive, so the tape loops in both directions. */
function wrap(value: number, size: number) {
    return ((value % size) + size) % size;
}

/**
 * One length of yellow and black barrier tape strung across the seam above
 * the footer, after the sliding line on 200pct.com. It runs with the page:
 * scrolling down pulls the lettering one way, scrolling back up pulls it
 * the other.
 */
export function Tape() {
    const { t } = useLocale();
    const zone = useRef<HTMLDivElement>(null);
    const words = t.footer.tape;

    useEffect(() => {
        const el = zone.current;
        const run = el?.querySelector<HTMLElement>('.s-tape-run');
        const first = run?.firstElementChild;

        if (
            !el ||
            !run ||
            !first ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let unit = 1;
        let shown = window.scrollY;
        let last = 0;
        let frame = 0;
        let near = false;

        const place = () => {
            run.style.transform = `translate3d(${-wrap(shown * PACE, unit)}px, 0, 0)`;
        };

        const measure = () => {
            unit = (first as HTMLElement).offsetWidth || 1;
            place();
        };

        const tick = (now: number) => {
            const gap = window.scrollY - shown;
            const passed = Math.min(64, now - last);

            last = now;
            frame = 0;

            if (Math.abs(gap) < 0.4) {
                shown = window.scrollY;
                place();

                return;
            }

            shown += gap * (1 - Math.exp(-passed / GLIDE));
            place();
            frame = requestAnimationFrame(tick);
        };

        const follow = () => {
            if (near && !frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        // The tape only runs while it is on or close to the screen.
        const watcher = new IntersectionObserver(
            ([entry]) => {
                near = entry.isIntersecting;

                if (near) {
                    shown = window.scrollY;
                    place();
                }
            },
            { rootMargin: '200px 0px' },
        );
        // The lettering changes width once its font has loaded.
        const sizer = new ResizeObserver(measure);

        measure();
        watcher.observe(el);
        sizer.observe(first);
        window.addEventListener('scroll', follow, { passive: true });
        window.addEventListener('resize', measure);

        return () => {
            cancelAnimationFrame(frame);
            watcher.disconnect();
            sizer.disconnect();
            window.removeEventListener('scroll', follow);
            window.removeEventListener('resize', measure);
            run.style.transform = '';
        };
    }, [words]);

    return (
        <div ref={zone} className="s-tape-zone" dir="ltr" aria-hidden="true">
            <div className="s-tape">
                <div className="s-tape-run">
                    {Array.from({ length: COPIES }, (_, copy) => (
                        <div className="s-tape-unit" key={copy}>
                            {words.map((word) => (
                                <Fragment key={word}>
                                    <bdi className="s-tape-word">{word}</bdi>
                                    <span className="s-tape-hatch" />
                                </Fragment>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
