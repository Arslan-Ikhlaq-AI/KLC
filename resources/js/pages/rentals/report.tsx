import { Head, Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { AdminPage, Empty, Panel, Table } from '@/components/admin/parts';
import { Plot, Ranking } from '@/components/admin/plot';
import { Button } from '@/components/ui/button';
import {
    day,
    days,
    money,
    month as monthName,
    PER,
    round,
} from '@/lib/rentals';
import type { Period } from '@/lib/rentals';

const URL = '/dashboard/monthly-totals';

type Span = {
    id: number;
    customer: string;
    first: number;
    days: number;
    total: number;
};

/** "2026-12" moved on by some months. */
const move = (month: string, by: number): string => {
    const [year, number] = month.split('-').map(Number);

    return new Date(Date.UTC(year, number - 1 + by, 1))
        .toISOString()
        .slice(0, 7);
};

const short = (amount: number): string =>
    amount.toLocaleString('en', { notation: 'compact' });

export default function RentalsReport({
    month,
    daysInMonth,
    today,
    total,
    expected,
    allTime,
    rows,
    cranes,
    customers,
    months,
}: {
    month: string;
    daysInMonth: number;
    today: string;
    total: number;
    /** Only for the month that is running. */
    expected: number | null;
    allTime: number;
    rows: {
        id: number;
        crane: string;
        number: string | null;
        customer: string;
        rate: number;
        period: Period;
        starts_on: string;
        returned_on: string | null;
        days: number;
        total: number;
    }[];
    cranes: {
        id: number;
        name: string;
        number: string | null;
        days: number;
        total: number;
        spans: Span[];
    }[];
    customers: { label: string; total: number }[];
    months: { day: string; total: number }[];
}) {
    const name = monthName(`${month}-01`);
    const thisMonth = today.slice(0, 7);
    const out = cranes.filter((crane) => crane.days > 0).length;
    const year = months.reduce((sum, row) => sum + row.total, 0);

    return (
        <AdminPage
            title="Monthly totals"
            description="What your machines earned, from the rentals you have recorded."
            actions={
                <Button variant="outline" asChild>
                    <a href={`${URL}/export?month=${month}`}>
                        <Download aria-hidden="true" />
                        Download as spreadsheet
                    </a>
                </Button>
            }
        >
            <Head title={`Monthly totals, ${name}`} />

            <section className="rounded-2xl bg-coal p-5 text-white sm:p-8">
                <nav
                    className="flex items-center gap-1"
                    aria-label="Choose a month"
                >
                    <Link
                        href={`${URL}?month=${move(month, -1)}`}
                        preserveScroll
                        aria-label="Month before"
                        className="-ms-2 rounded-md p-2 hover:bg-white/10"
                    >
                        <ChevronLeft className="size-5" aria-hidden="true" />
                    </Link>
                    <h2 className="min-w-40 text-center font-medium">{name}</h2>
                    {month < thisMonth && (
                        <Link
                            href={`${URL}?month=${move(month, 1)}`}
                            preserveScroll
                            aria-label="Month after"
                            className="rounded-md p-2 hover:bg-white/10"
                        >
                            <ChevronRight
                                className="size-5"
                                aria-hidden="true"
                            />
                        </Link>
                    )}
                </nav>
                <p className="mt-3 font-display text-4xl font-bold tabular-nums sm:text-5xl">
                    {round(total)}
                </p>
                <p className="mt-2 text-sm text-white/75">
                    {out} of {cranes.length}{' '}
                    {cranes.length === 1 ? 'machine' : 'machines'} rented out
                    {expected !== null &&
                        `, up to today. About ${round(expected)} by the end of the month if they stay out as planned.`}
                </p>
                <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-3 border-t border-white/15 pt-5 text-sm">
                    <div>
                        <dt className="text-white/75">Last 12 months</dt>
                        <dd className="font-display text-xl font-bold tabular-nums">
                            {round(year)}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-white/75">All time</dt>
                        <dd className="font-display text-xl font-bold tabular-nums">
                            {round(allTime)}
                        </dd>
                    </div>
                </dl>
            </section>

            {cranes.length > 0 && (
                <Panel title={`Each crane in ${name}`}>
                    <ul className="grid gap-4">
                        {cranes.map((crane) => (
                            <li
                                key={crane.id}
                                className="grid gap-x-6 gap-y-1.5 text-sm md:grid-cols-[13rem_minmax(0,1fr)_8rem] md:items-center"
                            >
                                <Link
                                    href={`/dashboard/cranes/${crane.id}/edit`}
                                    className="min-w-0 underline-offset-4 hover:underline"
                                >
                                    <span className="font-medium">
                                        {crane.name}
                                    </span>
                                    <span className="ms-2 text-muted-foreground md:ms-0 md:block">
                                        {crane.number}
                                    </span>
                                </Link>
                                <div
                                    className="relative h-8 overflow-hidden rounded-md bg-muted"
                                    dir="ltr"
                                >
                                    {crane.spans.map((span) => (
                                        <Link
                                            key={span.id}
                                            href={`/dashboard/rentals/${span.id}/edit`}
                                            title={`${span.customer}: ${days(span.days)}, ${round(span.total)}`}
                                            className="absolute inset-y-0 flex items-center rounded-md border-e-2 border-card bg-brand px-2 text-xs font-medium text-ink hover:bg-brand-soft"
                                            style={{
                                                left: `${((span.first - 1) / daysInMonth) * 100}%`,
                                                width: `${(span.days / daysInMonth) * 100}%`,
                                            }}
                                        >
                                            <span className="truncate">
                                                {span.customer}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                                <p className="flex justify-between gap-3 tabular-nums md:block md:text-end">
                                    <strong className="font-medium">
                                        {round(crane.total)}
                                    </strong>
                                    <span className="text-muted-foreground md:block">
                                        {crane.days === 0
                                            ? 'Not out'
                                            : days(crane.days)}
                                    </span>
                                </p>
                            </li>
                        ))}
                    </ul>
                </Panel>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
                <Panel title="The last 12 months">
                    <Plot
                        kind="bar"
                        name="Rented out"
                        unit={['dirham', 'dirhams']}
                        dayLabel="Month"
                        dayName={(date) => monthName(date, true)}
                        say={round}
                        tick={short}
                        points={months.map((row) => ({
                            day: row.day,
                            value: row.total,
                            note:
                                row.day.slice(0, 7) === thisMonth
                                    ? 'so far'
                                    : undefined,
                        }))}
                    />
                </Panel>
                <Panel title={`By customer in ${name}`}>
                    <Ranking
                        rows={customers}
                        say={round}
                        empty="No machines were out this month."
                    />
                </Panel>
            </div>

            {rows.length === 0 ? (
                <Empty>No machines were out in {name}.</Empty>
            ) : (
                <Table
                    headings={[
                        'Machine',
                        'Customer',
                        'Price',
                        'Dates',
                        'Days this month',
                        'This month',
                    ]}
                >
                    {rows.map((row) => (
                        <tr key={row.id}>
                            <td>
                                <Link
                                    href={`/dashboard/rentals/${row.id}/edit`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {row.crane}
                                </Link>
                                <div className="text-muted-foreground">
                                    {row.number}
                                </div>
                            </td>
                            <td>
                                <bdi>{row.customer}</bdi>
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {money(row.rate)} a {PER[row.period]}
                            </td>
                            <td className="whitespace-nowrap">
                                {day(row.starts_on)}
                                <div className="text-muted-foreground">
                                    {row.returned_on
                                        ? `to ${day(row.returned_on)}`
                                        : 'still out'}
                                </div>
                            </td>
                            <td className="tabular-nums">{row.days}</td>
                            <td className="font-medium whitespace-nowrap tabular-nums">
                                {money(row.total)}
                            </td>
                        </tr>
                    ))}
                    <tr className="font-semibold">
                        <td colSpan={4}>Total for {name}</td>
                        <td className="tabular-nums">
                            {rows.reduce((sum, row) => sum + row.days, 0)}
                        </td>
                        <td className="whitespace-nowrap tabular-nums">
                            {money(total)}
                        </td>
                    </tr>
                </Table>
            )}
        </AdminPage>
    );
}

RentalsReport.layout = {
    breadcrumbs: [{ title: 'Monthly totals', href: URL }],
};
