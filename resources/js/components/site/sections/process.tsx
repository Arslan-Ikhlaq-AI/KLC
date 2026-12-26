import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { SectionHead } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';

const pad = (value: number) => String(value).padStart(2, '0');

/** Runs a job when the browser next has a free moment, or soon anyway. */
function whenIdle(run: () => void) {
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(run, { timeout: 1200 });
    } else {
        window.setTimeout(run, 60);
    }
}

/**
 * How a hire runs, from the quote to the machine going home, in four
 * steps. A path drawn in three dimensions runs through them: as the page
 * is scrolled a light travels along it, and each step it reaches lights
 * up: its number fills, its title darkens and the tick under it turns
 * yellow.
 *
 * The path is loaded when the section comes near the screen. Where it
 * cannot be drawn, the steps keep the flat line from the stylesheet and
 * light one after another when they scroll into view.
 */
export function Process() {
    const { t, isRtl } = useLocale();
    const box = useRef<HTMLDivElement>(null);
    const stage = useRef<HTMLDivElement>(null);
    const [mode, setMode] = useState<'wait' | 'path' | 'flat'>('wait');
    const [lit, setLit] = useState(0);
    const steps = t.process.steps;

    useEffect(() => {
        const host = box.current;
        const canvasHost = stage.current;

        if (!host || !canvasHost) {
            return;
        }

        let left = false;
        let remove: (() => void) | null = null;
        const flat = () => {
            if (!left) {
                remove?.();
                remove = null;
                setMode('flat');
            }
        };
        const near = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                near.disconnect();
                import('@/site/steps-path')
                    .then(({ mountStepsPath }) => {
                        // Setting the scene up takes the processor a
                        // moment, so it waits for a pause in the scrolling.
                        whenIdle(() => {
                            if (left) {
                                return;
                            }

                            remove = mountStepsPath({
                                box: host,
                                stage: canvasHost,
                                items: Array.from(
                                    host.querySelectorAll<HTMLElement>(
                                        '.s-step',
                                    ),
                                ),
                                rtl: isRtl,
                                onProgress: setLit,
                                onLost: flat,
                            });
                            setMode(remove ? 'path' : 'flat');
                        });
                    })
                    .catch(flat);
            },
            // Two screens ahead, so the path is ready before it is seen.
            { rootMargin: '200% 0px' },
        );

        near.observe(host);

        return () => {
            left = true;
            near.disconnect();
            remove?.();
        };
    }, [isRtl]);

    // Without the path: light every step once the row is on screen.
    useEffect(() => {
        const host = box.current;

        if (mode !== 'flat' || !host) {
            return;
        }

        const seen = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setLit(steps.length);
                    seen.disconnect();
                }
            },
            { threshold: 0.35 },
        );

        seen.observe(host);

        return () => seen.disconnect();
    }, [mode, steps.length]);

    return (
        <section id="process" className="s-pad s-process">
            <div className="s-wrap">
                <SectionHead
                    eyebrow={t.process.label}
                    lines={t.process.lines}
                />

                <div
                    ref={box}
                    className={cn(
                        's-path',
                        mode === 'path' && 'has-3d',
                        mode === 'flat' && 'is-flat',
                    )}
                >
                    <div
                        ref={stage}
                        className="s-path-stage"
                        aria-hidden="true"
                    />
                    <ol className="s-steps">
                        {steps.map((step, index) => (
                            <li
                                key={step.title}
                                className="s-step"
                                style={{ '--i': index } as CSSProperties}
                                data-lit={index < lit}
                                data-reveal
                            >
                                <bdi className="s-step-num s-num block">
                                    {pad(index + 1)}
                                </bdi>
                                <h3>{step.title}</h3>
                                <p>{step.body}</p>
                                <span className="s-step-tag">
                                    <Check aria-hidden="true" />
                                    {step.tag}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}
