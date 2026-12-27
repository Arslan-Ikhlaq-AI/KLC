import { Head, Link, router } from '@inertiajs/react';
import { Download, MailWarning } from 'lucide-react';
import {
    AdminPage,
    Empty,
    Pager,
    SearchBox,
    StatusPicker,
    Table,
    Tabs,
    visit,
} from '@/components/admin/parts';
import type { Paginated } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { money, PER } from '@/lib/rentals';
import { machinesOf, place, tel, when, words } from '@/lib/admin';
import type { Quote } from './show';

const URL = '/dashboard/quotes';

export default function QuotesIndex({
    quotes,
    filters,
    counts,
    statuses,
}: {
    quotes: Paginated<Quote & { rentals: { id: number }[] }>;
    filters: { q: string; status: string | null };
    counts: Record<string, number>;
    statuses: string[];
}) {
    const query = new URLSearchParams(
        Object.entries(filters).filter((pair): pair is [string, string] =>
            Boolean(pair[1]),
        ),
    ).toString();

    return (
        <AdminPage
            title="Quote requests"
            description="Click a status to change it. When a job is won, rent the machine out from here."
            actions={
                <Button variant="outline" asChild>
                    <a href={`${URL}/export${query ? `?${query}` : ''}`}>
                        <Download aria-hidden="true" />
                        Download as spreadsheet
                    </a>
                </Button>
            }
        >
            <Head title="Quote requests" />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs
                    label="Status"
                    value={filters.status}
                    onChange={(status) => visit(URL, { ...filters, status })}
                    items={[
                        { value: null, label: 'All', count: counts.all },
                        ...statuses.map((status) => ({
                            value: status,
                            label: words(status),
                            count: counts[status] ?? 0,
                        })),
                    ]}
                />
                <SearchBox
                    value={filters.q}
                    placeholder="Name, phone, email or reference"
                    onSearch={(q) => visit(URL, { ...filters, q })}
                />
            </div>

            {quotes.data.length === 0 ? (
                <Empty>
                    {query
                        ? 'No requests match this.'
                        : 'No quote requests yet. They appear here as soon as a visitor sends the form.'}
                </Empty>
            ) : (
                <Table
                    headings={[
                        'Customer',
                        'Contact',
                        'Equipment',
                        'Received',
                        'Price quoted',
                        'Status',
                        '',
                    ]}
                >
                    {quotes.data.map((quote) => (
                        <tr key={quote.id} className="align-top">
                            <td>
                                <Link
                                    href={`${URL}/${quote.id}`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {quote.name}
                                </Link>
                                <div className="text-muted-foreground">
                                    {quote.company ?? '—'}
                                </div>
                            </td>
                            <td>
                                <a
                                    href={tel(quote.phone)}
                                    className="whitespace-nowrap underline-offset-4 hover:underline"
                                >
                                    {quote.phone}
                                </a>
                                <div>
                                    <a
                                        href={`mailto:${quote.email}`}
                                        className="text-muted-foreground underline-offset-4 hover:underline"
                                    >
                                        {quote.email}
                                    </a>
                                </div>
                            </td>
                            <td>
                                {machinesOf(quote)}
                                <div className="text-muted-foreground">
                                    {words(quote.duration)} ·{' '}
                                    {place(quote.emirate)}
                                </div>
                            </td>
                            <td className="whitespace-nowrap">
                                {when(quote.created_at)}
                                <div className="font-mono text-xs text-muted-foreground">
                                    {quote.reference}
                                </div>
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {quote.quoted_rate && quote.quoted_period ? (
                                    <>
                                        {money(quote.quoted_rate)}
                                        <div className="text-muted-foreground">
                                            a {PER[quote.quoted_period]}
                                        </div>
                                    </>
                                ) : (
                                    '—'
                                )}
                            </td>
                            <td>
                                <StatusPicker
                                    url={`${URL}/${quote.id}`}
                                    value={quote.status}
                                    options={statuses}
                                    label={`Status of ${quote.name}`}
                                />
                                {!quote.emailed_at && quote.email_error && (
                                    <div className="mt-1.5 flex items-center gap-1 text-xs whitespace-nowrap text-muted-foreground">
                                        <MailWarning
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        Not emailed
                                    </div>
                                )}
                            </td>
                            <td className="text-end">
                                {quote.rentals[0] ? (
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link
                                            href={`/dashboard/rentals/${quote.rentals[0].id}/edit`}
                                        >
                                            See rental
                                        </Link>
                                    </Button>
                                ) : (
                                    quote.status === 'won' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() =>
                                                router.post(
                                                    `${URL}/${quote.id}/customer`,
                                                )
                                            }
                                        >
                                            Rent out
                                        </Button>
                                    )
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            <Pager pages={quotes} />
        </AdminPage>
    );
}

QuotesIndex.layout = {
    breadcrumbs: [{ title: 'Quote requests', href: URL }],
};
