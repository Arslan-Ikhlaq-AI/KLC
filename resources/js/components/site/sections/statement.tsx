import { Check } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import type { CSSProperties } from 'react';
import { useLocale } from '@/site/i18n';

/** How many words are part-inked at once: the soft edge of the ink. */
const EDGE = 5;

/** Where in the window the sentence starts to take ink, and is done. */
const FROM = 0.92;
const TO = 0.64;

type Run = { accent: boolean; first: number; words: string[] };

/**
 * "KLC rents out *every machine*. *Your crew* runs it" as runs of words, each
 * word numbered along the sentence. The starred runs are the accented
 * ones.
 */
function runs(text: string): { list: Run[]; count: number } {
    const list: Run[] = [];
    let count = 0;

    text.split('*').forEach((part, index) => {
        const words = part.trim().split(/\s+/).filter(Boolean);

        if (words.length > 0) {
            list.push({ accent: index % 2 === 1, first: count, words });
            count += words.length;
        }
    });

    return { list, count };
}

/**
 * Who KLC is, in one sentence, directly under the opening: a light
 * section in the hero's own slate and gold, with the three things every
 * hire comes with under it. As the section comes up the page the
 * sentence takes its ink word by word, and a line is drawn under the
 * accented words as the ink reaches them. The script only sets --p (how
 * far through, 0 to 1) on the section; the stylesheet does the rest
 * (site-statement.css). Without motion the sentence is simply there.
 */
export function Statement() {
    const { t } = useLocale();
    const section = useRef<HTMLElement>(null);
    const quote = useRef<HTMLQuoteElement>(null);
    const { list, count } = useMemo(
        () => runs(t.statement.text),
        [t.statement.text],
    );

    useEffect(() => {
        const host = section.current;
        const line = quote.current;

        if (
            !host ||
            !line ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let frame = 0;
        let last = -1;

        const measure = () => {
            frame = 0;

            const box = line.getBoundingClientRect();
            const tall = window.innerHeight;
            const from = tall * FROM;
            const travel = from - tall * TO + box.height;
            const p = Math.min(1, Math.max(0, (from - box.top) / travel));

            if (p !== last) {
                last = p;
                host.style.setProperty('--p', p.toFixed(3));
            }
        };

        const queue = () => {
            frame ||= requestAnimationFrame(measure);
        };

        measure();
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
            host.style.removeProperty('--p');
        };
    }, []);

    return (
        <section
            ref={section}
            id="about"
            className="s-who"
            style={{ '--n': count, '--edge': EDGE } as CSSProperties}
        >
            <span className="s-who-line" aria-hidden="true" />
            <div className="s-wrap">
                <figure className="s-who-figure">
                    <p className="s-eyebrow s-eyebrow-bare">
                        {t.statement.label}
                    </p>
                    <blockquote ref={quote} className="s-who-quote">
                        {list.map((run, at) => {
                            const words = run.words.map((word, index) => (
                                <span
                                    key={run.first + index}
                                    className="s-who-word"
                                    style={
                                        {
                                            '--i': run.first + index,
                                        } as CSSProperties
                                    }
                                >
                                    {word}
                                    {index < run.words.length - 1 && ' '}
                                </span>
                            ));

                            return (
                                <span key={run.first}>
                                    {at > 0 && ' '}
                                    {run.accent ? (
                                        <em
                                            className="s-who-mark"
                                            style={
                                                {
                                                    '--i': run.first,
                                                    '--c': run.words.length,
                                                } as CSSProperties
                                            }
                                        >
                                            {words}
                                        </em>
                                    ) : (
                                        words
                                    )}
                                </span>
                            );
                        })}
                    </blockquote>
                    <figcaption data-reveal>
                        <ul className="s-who-points">
                            {t.hero.points.map((point) => (
                                <li key={point}>
                                    <span
                                        className="s-who-tick"
                                        aria-hidden="true"
                                    >
                                        <Check />
                                    </span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
