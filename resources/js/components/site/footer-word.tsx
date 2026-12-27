import { useEffect, useRef } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { useLocale } from '@/site/i18n';

/** How long the lighter grey takes to catch up with the scroll, in milliseconds. */
const GLIDE = 260;

/**
 * Text cut into the pieces that rise one after another: single letters,
 * or whole words where the letters join (Arabic). `from` numbers them, so
 * the two lines of the name rise as one run.
 */
function pieces(text: string, byLetter: boolean, from: number) {
    const nodes: ReactNode[] = [];
    let count = from;

    for (const part of byLetter ? Array.from(text) : text.split(/(\s+)/)) {
        if (part.trim() === '') {
            nodes.push(part);

            continue;
        }

        nodes.push(
            <span
                key={count}
                className="s-word-ch"
                style={{ '--i': count } as CSSProperties}
            >
                {part}
            </span>,
        );
        count++;
    }

    return { nodes, next: count };
}

/**
 * The company's full name across the foot of the page, in grey: "Kohsar
 * Liftline" large, the rest of it on a smaller line of the same width. As
 * it scrolls into view its letters rise into place one after another, and
 * as the page is scrolled on to its end a lighter grey crosses both lines
 * from the first letter to the last; scrolling back up drains it again.
 *
 * Without scripts, and for visitors who ask for reduced motion, it simply
 * stands there in the lighter grey.
 */
export function FooterWord() {
    const { t, locale } = useLocale();
    const ref = useRef<HTMLParagraphElement>(null);
    const [name, trade] = t.footer.word;
    const byLetter = locale !== 'ar';
    const first = pieces(name, byLetter, 0);
    const second = pieces(trade, byLetter, first.next);

    useEffect(() => {
        const el = ref.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let shown = 0;
        let last = 0;
        let frame = 0;

        /**
         * Where the name stands on screen: whether any of it shows,
         * whether enough of it shows to bring the letters up, and how
         * much of it should be filled, from 0 to 1 — nothing until a
         * third of it has come up into view, all of it at the page's end.
         */
        const read = () => {
            const box = el.getBoundingClientRect();
            const view = window.innerHeight;
            const part = box.height * 0.35;
            const near = box.bottom > 0 && box.top < view;
            const done = view - part - box.top;
            const left =
                document.documentElement.scrollHeight - view - window.scrollY;

            return {
                near,
                seen: near && done >= 0 && box.bottom >= part,
                aim:
                    !near || done <= 0
                        ? 0
                        : Math.min(1, done / (done + Math.max(0, left))),
            };
        };

        const paint = () => {
            // Past 100, so the soft leading edge clears the last letter.
            el.style.setProperty('--fill', `${(shown * 116).toFixed(2)}%`);
        };

        const tick = (now: number) => {
            const { near, seen, aim } = read();
            const gap = aim - shown;
            const passed = Math.min(64, now - last);

            last = now;
            frame = 0;

            // The letters rise once the name is on screen, and go back
            // below the line once it has left, so they rise again next time.
            if (seen) {
                el.classList.add('is-in');
            } else if (!near) {
                el.classList.remove('is-in');
            }

            if (!near || Math.abs(gap) < 0.002) {
                shown = aim;
                paint();

                return;
            }

            shown += gap * (1 - Math.exp(-passed / GLIDE));
            paint();
            frame = requestAnimationFrame(tick);
        };

        // Looks again on the next frame. Every scroll asks for this, so the
        // name is judged by where it really is, never by a missed signal.
        const wake = () => {
            if (!frame) {
                last = performance.now();
                frame = requestAnimationFrame(tick);
            }
        };

        // Catches the name moving without a scroll, as when the page above
        // it changes height.
        const watcher = new IntersectionObserver(wake, {
            threshold: [0, 0.35, 1],
        });

        el.classList.add('is-set');
        watcher.observe(el);
        window.addEventListener('scroll', wake, { passive: true });
        window.addEventListener('resize', wake);
        wake();

        return () => {
            cancelAnimationFrame(frame);
            watcher.disconnect();
            window.removeEventListener('scroll', wake);
            window.removeEventListener('resize', wake);
            el.classList.remove('is-set', 'is-in');
            el.style.removeProperty('--fill');
        };
    }, [locale]);

    return (
        <p
            ref={ref}
            className="s-footer-word"
            role="img"
            aria-label={`${name} ${trade}`}
        >
            {[first.nodes, second.nodes].map((nodes, row) => (
                <span key={row} className="s-word-row">
                    <span className="s-word-base">{nodes}</span>
                    <span className="s-word-fill">{nodes}</span>
                </span>
            ))}
        </p>
    );
}
