import { Link, router } from '@inertiajs/react';
import { ChevronDown, Search } from 'lucide-react';
import { useState } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { words } from '@/lib/admin';
import { cn } from '@/lib/utils';

export type Paginated<T> = {
    data: T[];
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

/** The frame of every admin page: its name, what it is for, its actions. */
export function AdminPage({
    title,
    description,
    actions,
    children,
    narrow = false,
}: {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    narrow?: boolean;
}) {
    return (
        <div
            className={cn(
                'mx-auto flex w-full max-w-[82rem] flex-1 flex-col gap-6 p-4 pb-10 sm:p-8 sm:pt-4',
                narrow && 'mx-0 max-w-3xl',
            )}
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-bold tracking-tight">
                        {title}
                    </h1>
                    {description && (
                        <p className="mt-1 text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex flex-wrap gap-2">{actions}</div>
                )}
            </div>
            {children}
        </div>
    );
}

export function Panel({
    title,
    description,
    action,
    children,
    className,
}: {
    title?: string;
    description?: ReactNode;
    /** A link at the end of the title's line. */
    action?: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section
            className={cn('min-w-0 rounded-xl bg-card p-5 sm:p-6', className)}
        >
            {title && (
                <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-lg font-bold">{title}</h2>
                    {action}
                </div>
            )}
            {description && (
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            )}
            <div className={cn(title && 'mt-4')}>{children}</div>
        </section>
    );
}

export function Field({
    id,
    label,
    hint,
    error,
    children,
    className,
}: {
    id: string;
    label: ReactNode;
    hint?: ReactNode;
    error?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid content-start gap-2', className)}>
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && !error && (
                <p className="text-xs text-muted-foreground">{hint}</p>
            )}
            <InputError message={error} />
        </div>
    );
}

export const fieldClass =
    'w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm';

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
    return <textarea className={cn(fieldClass, className)} {...props} />;
}

export function Choice({ className, ...props }: ComponentProps<'select'>) {
    return (
        <select className={cn(fieldClass, 'h-9 py-1', className)} {...props} />
    );
}

const TONES: Record<string, string> = {
    new: 'bg-brand text-ink',
    contacted: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    quoted: 'bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200',
    won: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    live: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    out: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200',
    late: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    booked: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
    free: 'bg-brand text-ink',
    scheduled: 'bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200',
};

/** Where a quote request, a post, a crane or a rental stands. */
export function State({ value }: { value: string }) {
    return (
        <span
            className={cn(
                'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
                TONES[value] ?? 'bg-muted text-muted-foreground',
            )}
        >
            {words(value)}
        </span>
    );
}

/** Where a quote request stands, changed on the spot. */
export function StatusPicker({
    url,
    value,
    options,
    label,
}: {
    url: string;
    value: string;
    options: string[];
    label: string;
}) {
    return (
        <span className="relative inline-block">
            <select
                aria-label={label}
                value={value}
                onChange={(event) =>
                    router.patch(
                        url,
                        { status: event.target.value },
                        { preserveScroll: true },
                    )
                }
                className={cn(
                    'cursor-pointer appearance-none rounded-full py-1 ps-3 pe-7 text-xs font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    TONES[value] ?? 'bg-muted text-muted-foreground',
                )}
            >
                {options.map((option) => (
                    <option
                        key={option}
                        value={option}
                        className="bg-card text-foreground"
                    >
                        {words(option)}
                    </option>
                ))}
            </select>
            <ChevronDown
                className="pointer-events-none absolute end-2 top-1.5 size-3.5"
                aria-hidden="true"
            />
        </span>
    );
}

/** Opens `url` with the filters that are set. */
export function visit(url: string, filters: Record<string, string | null>) {
    const query = Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value),
    ) as Record<string, string>;

    router.get(url, query, { preserveState: true, preserveScroll: true });
}

export function SearchBox({
    value,
    placeholder,
    onSearch,
}: {
    value: string;
    placeholder: string;
    onSearch: (words: string) => void;
}) {
    const [text, setText] = useState(value);

    return (
        <form
            role="search"
            className="relative w-full sm:w-72"
            onSubmit={(event) => {
                event.preventDefault();
                onSearch(text.trim());
            }}
        >
            <Search
                className="pointer-events-none absolute start-3 top-2.5 size-4 text-muted-foreground"
                aria-hidden="true"
            />
            <Input
                type="search"
                className="bg-card ps-9"
                aria-label={placeholder}
                placeholder={placeholder}
                value={text}
                onChange={(event) => {
                    setText(event.target.value);

                    // The box's own "clear" cross empties it in one go.
                    if (event.target.value === '' && value !== '') {
                        onSearch('');
                    }
                }}
            />
        </form>
    );
}

export function Tabs({
    items,
    value,
    onChange,
    label,
}: {
    items: { value: string | null; label: string; count?: number }[];
    value: string | null;
    onChange: (value: string | null) => void;
    label: string;
}) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap gap-1">
            {items.map((item) => (
                <button
                    key={item.label}
                    type="button"
                    aria-pressed={item.value === value}
                    onClick={() => onChange(item.value)}
                    className={cn(
                        'cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                        item.value === value
                            ? 'bg-coal text-white dark:bg-white dark:text-ink'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                >
                    {item.label}
                    {item.count !== undefined && (
                        <span className="ms-1.5 opacity-70">{item.count}</span>
                    )}
                </button>
            ))}
        </div>
    );
}

export function Table({
    headings,
    children,
}: {
    headings: string[];
    children: ReactNode;
}) {
    return (
        <div className="overflow-x-auto rounded-xl bg-card">
            <table className="w-full min-w-[46rem] text-sm">
                <thead className="border-b text-xs text-muted-foreground">
                    <tr>
                        {headings.map((heading) => (
                            <th
                                key={heading}
                                scope="col"
                                className="px-4 py-3 text-start font-medium"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y [&_td]:px-4 [&_td]:py-3 [&_tr]:hover:bg-muted/40">
                    {children}
                </tbody>
            </table>
        </div>
    );
}

export function Empty({ children }: { children: ReactNode }) {
    return (
        <p className="rounded-xl bg-card p-12 text-center text-sm text-muted-foreground">
            {children}
        </p>
    );
}

export function Pager({ pages }: { pages: Paginated<unknown> }) {
    if (!pages.prev_page_url && !pages.next_page_url) {
        return null;
    }

    return (
        <nav className="flex justify-between" aria-label="Pages">
            {pages.prev_page_url ? (
                <Button variant="outline" size="sm" asChild>
                    <Link href={pages.prev_page_url}>Newer</Link>
                </Button>
            ) : (
                <span />
            )}
            {pages.next_page_url && (
                <Button variant="outline" size="sm" asChild>
                    <Link href={pages.next_page_url}>Older</Link>
                </Button>
            )}
        </nav>
    );
}

/** Asks before deleting something for good. */
export function ConfirmDelete({
    url,
    title,
    body,
    children,
}: {
    url: string;
    title: string;
    body: string;
    /** The button that opens the question. */
    children: ReactNode;
}) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{body}</DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="secondary">Keep it</Button>
                    </DialogClose>
                    <DialogClose asChild>
                        <Button
                            variant="destructive"
                            onClick={() => router.delete(url)}
                        >
                            Delete
                        </Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
