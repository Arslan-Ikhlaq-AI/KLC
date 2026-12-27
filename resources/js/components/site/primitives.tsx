import { Link } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { KlcEmblem } from '@/components/klc-logo';
import { cn } from '@/lib/utils';

/** "the *Emirates.*" becomes text with an accented word. */
export function renderAccent(line: string): ReactNode[] {
    return line.split('*').map((part, index) =>
        index % 2 === 1 ? (
            <em className="s-accent" key={index}>
                {part}
            </em>
        ) : (
            part
        ),
    );
}

/** The same text without its accent marks, for captions and labels. */
export function plain(text: string): string {
    return text.replaceAll('*', '');
}

/** Heading lines run together as one sentence. */
export function headingText(lines: string[]): ReactNode[] {
    return renderAccent(lines.join(' '));
}

/** Heading lines kept as written, each on its own line. */
export function Lines({ lines }: { lines: string[] }) {
    return lines.map((line) => (
        <span key={line} className="block">
            {renderAccent(line)}
        </span>
    ));
}

/**
 * The top of a section: a small label, the heading, and beside it either
 * an introduction or whatever is passed as children (a call-out, a note).
 */
export function SectionHead({
    eyebrow,
    lines,
    intro,
    children,
    className,
}: {
    eyebrow: string;
    lines: string[];
    intro?: string;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <header className={cn('s-head', className)}>
            <div data-reveal>
                <p className="s-eyebrow">{eyebrow}</p>
                <h2 className="s-display s-h2">{headingText(lines)}</h2>
            </div>
            {(intro || children) && (
                <div className="s-head-side" data-reveal>
                    {intro && <p className="s-muted text-[1.06rem]">{intro}</p>}
                    {children}
                </div>
            )}
        </header>
    );
}

/** The round arrow in the corner of a card or tile. */
export function Go() {
    return (
        <span className="s-go" aria-hidden="true">
            <ArrowUpRight className="s-flip" />
        </span>
    );
}

/** The arrow at the end of a button. */
export function ButtonArrow() {
    return (
        <span className="s-btn-arrow" aria-hidden="true">
            <ArrowRight className="s-flip" />
        </span>
    );
}

export function ButtonLink({
    href,
    children,
    variant = 'primary',
    size = 'md',
    arrow = true,
    className,
}: {
    href: string;
    children: ReactNode;
    variant?: 'primary' | 'dark' | 'outline' | 'glass';
    /** bar: the compact size used in the menu. */
    size?: 'md' | 'lg' | 'bar';
    arrow?: boolean;
    className?: string;
}) {
    return (
        <Link
            href={href}
            className={cn(
                's-btn',
                `s-btn-${variant}`,
                size === 'lg' && 's-btn-lg',
                size === 'bar' && 's-btn-bar',
                className,
            )}
        >
            {children}
            {arrow && <ButtonArrow />}
        </Link>
    );
}

/**
 * A whole number that counts up from zero the first time it scrolls into
 * view. The server and the first render show the final figure, so it reads
 * correctly without scripts and for visitors who prefer reduced motion.
 */
export function CountUp({
    value,
    delay = 0,
}: {
    value: number;
    /**
     * Milliseconds to wait when the number is already on screen as the page
     * opens, so it can follow the page's own entrance. Numbers that scroll
     * into view later start at once.
     */
    delay?: number;
}) {
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        const el = ref.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const length = 1700;
        const mounted = performance.now();
        let frame = 0;

        el.textContent = '0';

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) {
                    return;
                }

                observer.disconnect();

                const seen = performance.now();
                const start = seen + (seen - mounted < 500 ? delay : 0);
                const tick = (now: number) => {
                    const part = Math.min(
                        1,
                        Math.max(0, (now - start) / length),
                    );

                    el.textContent = String(
                        Math.round(value * (1 - (1 - part) ** 4)),
                    );

                    if (part < 1) {
                        frame = requestAnimationFrame(tick);
                    }
                };

                frame = requestAnimationFrame(tick);
            },
            { threshold: 0.4 },
        );

        observer.observe(el);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
            el.textContent = String(value);
        };
    }, [value, delay]);

    return <span ref={ref}>{value}</span>;
}

/** Responsive WebP from /public/media with a small and a large rendition. */
export function Picture({
    src,
    sizes,
    alt = '',
    className,
    eager = false,
    display = '(min-width: 1024px) 40vw, 100vw',
}: {
    /** Path under /media without the size suffix, e.g. "fleet/excavators". */
    src: string;
    /** Widths available on disk, small then large. */
    sizes: [number, number];
    alt?: string;
    className?: string;
    eager?: boolean;
    /** How wide the picture is shown, as an img "sizes" value. */
    display?: string;
}) {
    const [small, large] = sizes;

    return (
        <img
            src={`/media/${src}-${small}.webp`}
            srcSet={`/media/${src}-${small}.webp ${small}w, /media/${src}-${large}.webp ${large}w`}
            sizes={display}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className={className}
        />
    );
}

/** Widths on disk for the two picture folders. */
export function pictureSizes(src: string): [number, number] {
    return src.startsWith('fleet/') ? [800, 1600] : [960, 1920];
}

/**
 * The KLC logo on the public site: the letters as a mobile crane, drawn
 * in components/klc-logo.
 */
export function Logo({
    size = 'bar',
    label = 'KLC',
    className,
}: {
    /** bar: inside the menu. footer: larger, with the name beneath. */
    size?: 'bar' | 'footer';
    /** Empty when the logo sits inside a link that is already labelled. */
    label?: string;
    className?: string;
}) {
    return size === 'footer' ? (
        <KlcEmblem
            label={label}
            name="Kohsar Liftline"
            className={cn('h-36 sm:h-44', className)}
        />
    ) : (
        <KlcEmblem
            label={label}
            className={cn('s-logo h-[52px] lg:h-[66px]', className)}
        />
    );
}
