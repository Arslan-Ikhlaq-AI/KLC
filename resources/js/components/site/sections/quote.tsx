import type { CSSProperties } from 'react';
import { Lines } from '@/components/site/primitives';

const BACK = '/media/hero-reel/back-5';
const MACHINES = '/media/img/quote-machines';

/**
 * The top of the quote page, kept short so the form shows under it: the
 * heading and a line, beside three clean KLC machines standing in front of
 * Dubai. The machines are a picture of their own, so they stay whole at
 * every width and change sides in Arabic with their lettering the right
 * way round.
 */
export function QuoteHero({
    lines,
    intro,
}: {
    lines: string[];
    intro?: string;
}) {
    return (
        <section className="s-qh s-on-dark">
            <div className="s-qh-bg" aria-hidden="true">
                <img
                    src={`${BACK}-2400.webp`}
                    srcSet={`${BACK}-1280.webp 1280w, ${BACK}-2400.webp 2400w`}
                    sizes="100vw"
                    alt=""
                    decoding="async"
                />
            </div>
            <div className="s-wrap">
                <div className="s-qh-words">
                    <h1 className="s-display s-qh-title s-rise">
                        <Lines lines={lines} />
                    </h1>
                    {intro && (
                        <p
                            className="s-qh-intro s-rise"
                            style={{ '--rise': 1 } as CSSProperties}
                        >
                            {intro}
                        </p>
                    )}
                </div>
                <img
                    className="s-qh-machines s-rise"
                    style={{ '--rise': 2 } as CSSProperties}
                    src={`${MACHINES}-1000.webp`}
                    srcSet={`${MACHINES}-1000.webp 1000w, ${MACHINES}-2000.webp 2000w`}
                    sizes="(min-width: 1024px) 56vw, 100vw"
                    width={2000}
                    height={559}
                    alt=""
                    decoding="async"
                />
            </div>
        </section>
    );
}
