import { Link } from '@inertiajs/react';

/** How thick each length of the boom is, from the crane to the tip. */
const DEPTH = ['h-22', 'h-18', 'h-14', 'h-11'];

/**
 * Where the quote requests stand, drawn as a telescopic boom: each stage
 * slides out of the one before it, from a new request to a job won, and
 * the hook hangs from the last. Each length opens its own list.
 */
export function Boom({
    stages,
}: {
    stages: { label: string; total: number; href: string }[];
}) {
    return (
        <div className="flex pe-7">
            <ol className="grid flex-1 grid-cols-4">
                {stages.map((stage, index) => (
                    <li key={stage.label}>
                        <Link
                            href={stage.href}
                            className="group block rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-brand"
                        >
                            <span className="flex h-22 items-center">
                                <span
                                    className={`${DEPTH[index]} relative flex w-full items-center justify-center bg-brand transition-colors group-hover:bg-brand-soft ${index === 0 ? 'rounded-s-lg' : ''}`}
                                >
                                    {/* The collar the next length slides out of. */}
                                    <span className="absolute inset-y-0 end-0 w-2 bg-brand-deep/70" />
                                    <strong className="font-display text-3xl leading-none font-bold text-ink tabular-nums sm:text-4xl">
                                        {stage.total}
                                    </strong>
                                </span>
                            </span>
                            <span className="mt-2 block text-center text-xs text-white/85 group-hover:text-white sm:text-sm">
                                {stage.label}
                            </span>
                        </Link>
                    </li>
                ))}
            </ol>
            {/* The sheave at the tip, the rope and the hook. */}
            <svg
                viewBox="0 0 28 96"
                className="-me-7 h-24 w-7 shrink-0 self-start"
                fill="none"
                aria-hidden="true"
            >
                <path d="M0 33h8l10 7v8l-10 7H0z" className="fill-brand" />
                <path d="M18 44v26" stroke="#fff" strokeWidth="1.5" />
                <rect
                    x="12.5"
                    y="66"
                    width="11"
                    height="9"
                    rx="1.5"
                    className="fill-brand"
                />
                <path
                    d="M18 75v5a5.5 5.5 0 1 1-5.5 5.5"
                    stroke="#fff"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
}
