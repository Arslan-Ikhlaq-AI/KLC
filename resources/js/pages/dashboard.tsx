import { Head, Link, router, usePage } from '@inertiajs/react';
import { MailWarning, Plus, Trash2 } from 'lucide-react';
import { Boom } from '@/components/admin/boom';
import { AdminPage, Empty, Panel, State } from '@/components/admin/parts';
import { Plot } from '@/components/admin/plot';
import { Button } from '@/components/ui/button';
import { machinesOf, place, when, words } from '@/lib/admin';
import { craneName, customerName, day, money, PER, round } from '@/lib/rentals';
import type { Rental } from '@/lib/rentals';
import { dashboard } from '@/routes';

type Summary = {
    /** This month's total so far, and the cranes that are out. */
    rentals: { total: number; cranes: number; out: number; list: Rental[] };
    pipeline: Record<string, number>;
    weeks: { day: string; total: number }[];
    visits: { day: string; visitors: number; views: number }[];
    visitors: number;
    contacts: number;
    livePosts: number;
    draftPosts: number;
    recent: {
        id: number;
        reference: string;
        name: string;
        company: string | null;
        equipment: string;
        more_equipment: string[] | null;
        emirate: string;
        status: string;
        created_at: string;
    }[];
    canSendMail: boolean;
    recipients: string[];
    notEmailed: number;
    hasSamples: boolean;
};

export default function Dashboard({ summary }: { summary: Summary | null }) {
    const { cookies } = usePage().props;

    if (!summary) {
        return (
            <AdminPage title="Dashboard">
                <Head title="Dashboard" />
                <Empty>
                    This account is not an admin account, so there is nothing to
                    show here.
                </Empty>
            </AdminPage>
        );
    }

    const waiting = summary.pipeline.new ?? 0;
    const mailReady = summary.canSendMail && summary.recipients.length > 0;

    return (
        <AdminPage
            title="Dashboard"
            actions={
                <Button asChild>
                    <Link href="/dashboard/posts/create">
                        <Plus aria-hidden="true" />
                        Write a post
                    </Link>
                </Button>
            }
        >
            <Head title="Dashboard" />

            <section className="rounded-2xl bg-coal p-5 text-white sm:p-8">
                <div className="mb-7 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h2 className="font-display text-2xl font-bold sm:text-3xl">
                        {waiting === 0
                            ? 'Every request has been answered.'
                            : `${waiting} ${waiting === 1 ? 'request is' : 'requests are'} waiting for a first call.`}
                    </h2>
                    <Link
                        href="/dashboard/quotes?status=lost"
                        className="text-sm text-white/75 underline-offset-4 hover:text-white hover:underline"
                    >
                        {summary.pipeline.lost ?? 0} lost
                    </Link>
                </div>
                <Boom
                    stages={['new', 'contacted', 'quoted', 'won'].map(
                        (status) => ({
                            label: words(status),
                            total: summary.pipeline[status] ?? 0,
                            href: `/dashboard/quotes?status=${status}`,
                        }),
                    )}
                />
            </section>

            {(!mailReady || summary.notEmailed > 0) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-brand-tint p-4 text-sm text-ink">
                    <MailWarning
                        className="size-5 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="flex-1 basis-64">
                        {mailReady
                            ? `${summary.notEmailed} quote ${summary.notEmailed === 1 ? 'request was' : 'requests were'} saved but not emailed to you. Open each one to see why and send it again.`
                            : 'Quote requests are saved here but not emailed to you yet. Add your SMTP details to turn emails on.'}
                    </p>
                    <Link
                        href={
                            mailReady ? '/dashboard/quotes' : '/dashboard/email'
                        }
                        className="font-semibold underline underline-offset-4"
                    >
                        {mailReady ? 'See the requests' : 'Set up email'}
                    </Link>
                </div>
            )}

            {summary.hasSamples && (
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-sm">
                    <p className="text-muted-foreground">
                        These figures include made-up sample requests, visits
                        and rentals.
                    </p>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                            router.delete('/dashboard/samples', {
                                preserveScroll: true,
                            })
                        }
                    >
                        <Trash2 aria-hidden="true" />
                        Remove sample data
                    </Button>
                </div>
            )}

            <Panel
                title="Machines rented out"
                action={
                    <Link
                        href="/dashboard/monthly-totals"
                        className="text-sm underline-offset-4 hover:underline"
                    >
                        Monthly totals
                    </Link>
                }
            >
                <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
                    <div>
                        <p className="font-display text-3xl font-bold tabular-nums">
                            {round(summary.rentals.total)}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            this month so far.{' '}
                            {summary.rentals.cranes === 0
                                ? 'Add your machines to start.'
                                : `${summary.rentals.out} of ${summary.rentals.cranes} cranes are out now.`}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-4"
                            asChild
                        >
                            <Link
                                href={
                                    summary.rentals.cranes === 0
                                        ? '/dashboard/cranes/create'
                                        : '/dashboard/rentals/create'
                                }
                            >
                                <Plus aria-hidden="true" />
                                {summary.rentals.cranes === 0
                                    ? 'Add a machine'
                                    : 'Rent out a machine'}
                            </Link>
                        </Button>
                    </div>
                    {summary.rentals.list.length > 0 && (
                        <ul className="-mx-2 grid content-start">
                            {summary.rentals.list.map((rental) => (
                                <li key={rental.id}>
                                    <Link
                                        href={`/dashboard/rentals/${rental.id}/edit`}
                                        className="flex items-center justify-between gap-4 rounded-md px-2 py-2 text-sm hover:bg-muted"
                                    >
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium">
                                                {craneName(rental.crane)}
                                            </span>
                                            <span className="block truncate text-muted-foreground">
                                                <bdi>
                                                    {customerName(
                                                        rental.customer,
                                                    )}
                                                </bdi>
                                                , {money(rental.rate)} a{' '}
                                                {PER[rental.period]}
                                            </span>
                                        </span>
                                        <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
                                            <State value={rental.state} />
                                            {rental.due_on && (
                                                <span className="text-xs text-muted-foreground">
                                                    due {day(rental.due_on)}
                                                </span>
                                            )}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </Panel>

            <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="Quote requests each week">
                    <Plot
                        kind="bar"
                        name="Quote requests"
                        unit={['request', 'requests']}
                        dayLabel="Week of"
                        points={summary.weeks.map((week) => ({
                            day: week.day,
                            value: week.total,
                        }))}
                    />
                </Panel>
                <Panel
                    title="Visitors each day"
                    action={
                        <Link
                            href="/dashboard/visitors"
                            className="text-sm underline-offset-4 hover:underline"
                        >
                            See more
                        </Link>
                    }
                >
                    {cookies.categories.includes('statistics') ? (
                        <Plot
                            kind="line"
                            name="Visitors"
                            unit={['visitor', 'visitors']}
                            points={summary.visits.map((visit) => ({
                                day: visit.day,
                                value: visit.visitors,
                                note: `${visit.views} pages opened`,
                            }))}
                        />
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            Visits are not being counted. Turn on statistics
                            cookies on the Cookies page.
                        </p>
                    )}
                </Panel>
            </div>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_17rem]">
                <Panel
                    title="Latest quote requests"
                    action={
                        <Link
                            href="/dashboard/quotes"
                            className="text-sm underline-offset-4 hover:underline"
                        >
                            See all
                        </Link>
                    }
                >
                    {summary.recent.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No quote requests yet. They appear here as soon as a
                            visitor sends the form.
                        </p>
                    ) : (
                        <ul className="-mx-2 grid">
                            {summary.recent.map((quote) => (
                                <li key={quote.id}>
                                    <Link
                                        href={`/dashboard/quotes/${quote.id}`}
                                        className="flex items-center justify-between gap-4 rounded-md px-2 py-2.5 text-sm hover:bg-muted"
                                    >
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium">
                                                <bdi>{quote.name}</bdi>
                                            </span>
                                            <span className="block truncate text-muted-foreground">
                                                {machinesOf(quote)},{' '}
                                                {place(quote.emirate)}
                                            </span>
                                        </span>
                                        <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row-reverse sm:items-center sm:gap-4">
                                            <State value={quote.status} />
                                            <span className="text-xs text-muted-foreground">
                                                {when(quote.created_at)}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </Panel>

                <Panel title="Also here">
                    <ul className="grid gap-1 text-sm">
                        {[
                            {
                                label: 'Contacts',
                                value: summary.contacts,
                                href: '/dashboard/contacts',
                            },
                            {
                                label: 'Visitors, 30 days',
                                value: summary.visitors,
                                href: '/dashboard/visitors',
                            },
                            {
                                label: 'Posts on the site',
                                value: summary.livePosts,
                                href: '/dashboard/posts?show=live',
                            },
                            {
                                label: 'Draft posts',
                                value: summary.draftPosts,
                                href: '/dashboard/posts?show=draft',
                            },
                        ].map((row) => (
                            <li key={row.label}>
                                <Link
                                    href={row.href}
                                    className="-mx-2 flex items-baseline justify-between rounded-md px-2 py-2 hover:bg-muted"
                                >
                                    {row.label}
                                    <strong className="font-display text-xl font-bold tabular-nums">
                                        {row.value}
                                    </strong>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </div>
        </AdminPage>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Dashboard', href: dashboard() }],
};
