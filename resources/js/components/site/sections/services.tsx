import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { headingText } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import type { ServiceId } from '@/site/content/services';
import { useLocale } from '@/site/i18n';

/* Every shape of a drawing carries a length of 1, so the stylesheet can
   draw it in as its service comes on screen. */
const one = { pathLength: 1 };

/**
 * The small drawing for each service, on a board of 64 by 64. The parts
 * named with s-svc-* move a little when the service is pointed at: the
 * boom rises, the load is lifted, the helmet tips, the low-bed pulls
 * away, the boom lengths part and the hand goes round the clock.
 */
const DRAWINGS: Record<ServiceId, ReactNode> = {
    // A mobile crane with its boom raised.
    hire: (
        <>
            <rect
                {...one}
                className="is-w"
                x="5"
                y="40"
                width="54"
                height="6"
                rx="2"
            />
            <rect
                {...one}
                className="is-w"
                x="10"
                y="30"
                width="24"
                height="10"
                rx="1.5"
            />
            <path {...one} className="is-w" d="M45 40V30h7l7 6.5V40" />
            <path {...one} className="is-thin" d="M52 30v6.5h7" />
            <circle {...one} className="is-w" cx="14" cy="50" r="4.6" />
            <circle {...one} className="is-w" cx="26" cy="50" r="4.6" />
            <circle {...one} className="is-w" cx="49" cy="50" r="4.6" />
            <g className="s-svc-boom">
                <g className="s-svc-plumb">
                    <path
                        {...one}
                        className="is-thin"
                        d="M54 32v7.5a2.7 2.7 0 1 1-2.9 1.9"
                    />
                </g>
                <rect
                    {...one}
                    className="is-y"
                    x="13"
                    y="28.8"
                    width="42"
                    height="6.4"
                    rx="2"
                />
            </g>
        </>
    ),
    // The lift drawn out on a sheet, with its radius marked.
    planning: (
        <>
            <path {...one} className="is-w" d="M5 11h43l11 11v32H5z" />
            <path {...one} className="is-y" d="M48 11v11h11z" />
            <path {...one} d="M15 45l21-23" />
            <path {...one} className="s-svc-rope is-thin" d="M36 22v9" />
            <rect
                {...one}
                className="s-svc-load is-y"
                x="31.5"
                y="31"
                width="9"
                height="8"
                rx="1"
            />
            <path {...one} className="is-thin" d="M15 49h21M15 47v4M36 47v4" />
        </>
    ),
    // A helmet.
    crew: (
        <g className="s-svc-hat">
            <path {...one} className="is-y" d="M10 45v-6a22 22 0 0 1 44 0v6z" />
            <path
                {...one}
                className="is-y"
                d="M26.5 45V19.5a5.5 5.5 0 0 1 11 0V45"
            />
            <rect
                {...one}
                className="is-w"
                x="4"
                y="45"
                width="56"
                height="7"
                rx="3.5"
            />
        </g>
    ),
    // A low-bed carrying a length of boom.
    transport: (
        <>
            <path
                {...one}
                className="s-svc-wind is-thin"
                d="M-2 33h6M-5 38.5h6M-1 44h4"
            />
            <g className="s-svc-truck">
                <rect
                    {...one}
                    className="is-y"
                    x="8"
                    y="30"
                    width="26"
                    height="14"
                />
                <path
                    {...one}
                    className="is-thin"
                    d="M8 44l6.5-14 6.5 14 6.5-14 6.5 14"
                />
                <path {...one} className="is-w" d="M46 44V25h9l7 8.5V44" />
                <path {...one} className="is-thin" d="M55 25v8.5h7" />
                <circle {...one} className="is-w" cx="12.5" cy="49.4" r="4.6" />
                <circle {...one} className="is-w" cx="24" cy="49.4" r="4.6" />
                <circle {...one} className="is-w" cx="54" cy="49.4" r="4.6" />
                <path {...one} d="M5 44h58M38 44v-7h8" />
            </g>
        </>
    ),
    // Two lengths of lattice boom on trestles, pinned together.
    assembly: (
        <>
            <g className="s-svc-half is-first">
                <path {...one} d="M10.5 54l6-19 6 19M12.7 47h7.6" />
                <rect
                    {...one}
                    className="is-y"
                    x="5"
                    y="17"
                    width="27"
                    height="17"
                />
                <path
                    {...one}
                    className="is-thin"
                    d="M5 34l6.75-17 6.75 17 6.75-17L32 34"
                />
            </g>
            <g className="s-svc-half is-second">
                <path {...one} d="M41.5 54l6-19 6 19M43.7 47h7.6" />
                <rect
                    {...one}
                    className="is-y"
                    x="32"
                    y="17"
                    width="27"
                    height="17"
                />
                <path
                    {...one}
                    className="is-thin"
                    d="M32 34l6.75-17 6.75 17 6.75-17L59 34"
                />
            </g>
            <circle
                {...one}
                className="s-svc-pin is-top is-dot"
                cx="32"
                cy="17"
                r="2.5"
            />
            <circle
                {...one}
                className="s-svc-pin is-foot is-dot"
                cx="32"
                cy="34"
                r="2.5"
            />
        </>
    ),
    // A clock with a nut at its middle: upkeep, round the clock.
    maintenance: (
        <>
            <circle {...one} className="is-w" cx="32" cy="31" r="23.5" />
            <path
                {...one}
                className="is-thin"
                d="M51.5 31H48M32 50.5V47M12.5 31H16"
            />
            <path {...one} className="s-svc-hour" d="M32 31h14" />
            <path {...one} className="s-svc-minute" d="M32 31V13" />
            <path
                {...one}
                className="is-y"
                d="M40.5 31l-4.25 7.36h-8.5L23.5 31l4.25-7.36h8.5z"
            />
            <circle {...one} className="is-w" cx="32" cy="31" r="3.1" />
        </>
    ),
};

/**
 * What a hire can come with: the six services on one screen, each as a
 * small drawing, its name and one line. The drawings are drawn in as the
 * section comes into view, and each moves a little when pointed at.
 */
export function Services() {
    const { t, href } = useLocale();
    const s = t.services;

    return (
        <section id="services" className="s-svc s-pad">
            <div className="s-wrap">
                <header className="s-svc-head" data-reveal>
                    <p className="s-eyebrow">{s.label}</p>
                    <h2 className="s-display s-h2">{headingText(s.lines)}</h2>
                    <p className="s-lead">{s.intro}</p>
                </header>

                <ul className="s-svc-grid">
                    {s.items.map((item, index) => (
                        <li
                            key={item.id}
                            className="s-svc-cell"
                            style={{ '--i': index % 3 } as CSSProperties}
                            data-reveal
                        >
                            <svg
                                viewBox="0 0 64 64"
                                className={cn('s-svc-ico', `is-${item.id}`)}
                                aria-hidden="true"
                            >
                                {DRAWINGS[item.id as ServiceId]}
                            </svg>
                            <h3 className="s-display">
                                <span>{item.title}</span>
                            </h3>
                            <p>{item.body}</p>
                        </li>
                    ))}
                </ul>

                <p className="s-svc-foot" data-reveal>
                    <span>{s.note}</span>
                    <Link href={href('/quote')} className="s-arrow-link">
                        {t.cta.button}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </p>
            </div>
        </section>
    );
}
