import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import {
    AdminPage,
    Empty,
    Pager,
    SearchBox,
    State,
    Table,
    Tabs,
    visit,
} from '@/components/admin/parts';
import type { Paginated } from '@/components/admin/parts';
import { Dates, GiveBack } from '@/components/admin/rentals';
import { Button } from '@/components/ui/button';
import { customerName, days, money, PER, round } from '@/lib/rentals';
import type { Rental } from '@/lib/rentals';

const URL = '/dashboard/rentals';

export default function RentalsIndex({
    rentals,
    filters,
    counts,
    today,
}: {
    rentals: Paginated<Rental>;
    filters: { q: string; show: string | null };
    counts: Record<'all' | 'out' | 'booked' | 'returned', number>;
    today: string;
}) {
    return (
        <AdminPage
            title="Rentals"
            description="Which machine is with which customer, and at what price."
            actions={
                <Button asChild>
                    <Link href={`${URL}/create`}>
                        <Plus aria-hidden="true" />
                        Rent out a machine
                    </Link>
                </Button>
            }
        >
            <Head title="Rentals" />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <Tabs
                    label="Rentals shown"
                    value={filters.show}
                    onChange={(show) => visit(URL, { q: filters.q, show })}
                    items={[
                        { value: null, label: 'All', count: counts.all },
                        { value: 'out', label: 'Out now', count: counts.out },
                        {
                            value: 'booked',
                            label: 'Booked',
                            count: counts.booked,
                        },
                        {
                            value: 'returned',
                            label: 'Returned',
                            count: counts.returned,
                        },
                    ]}
                />
                <SearchBox
                    value={filters.q}
                    placeholder="Machine or customer"
                    onSearch={(q) => visit(URL, { q, show: filters.show })}
                />
            </div>
            {rentals.data.length === 0 ? (
                <Empty>
                    {filters.q || filters.show
                        ? 'No rentals match this.'
                        : 'No rentals yet. Press “Rent out a machine” to record the first one.'}
                </Empty>
            ) : (
                <Table
                    headings={[
                        'Machine',
                        'Customer',
                        'Price',
                        'Dates',
                        'So far',
                        'Status',
                        '',
                    ]}
                >
                    {rentals.data.map((rental) => (
                        <tr key={rental.id}>
                            <td>
                                <Link
                                    href={`${URL}/${rental.id}/edit`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {rental.crane.name}
                                </Link>
                                <div className="text-muted-foreground">
                                    {rental.crane.number}
                                </div>
                            </td>
                            <td>
                                <bdi>{customerName(rental.customer)}</bdi>
                                {rental.site && (
                                    <div className="text-muted-foreground">
                                        <bdi>{rental.site}</bdi>
                                    </div>
                                )}
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {money(rental.rate)}
                                <div className="text-muted-foreground">
                                    a {PER[rental.period]}
                                </div>
                            </td>
                            <td className="whitespace-nowrap">
                                <Dates rental={rental} />
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                <span className="font-medium">
                                    {round(rental.total)}
                                </span>
                                <div className="text-muted-foreground">
                                    {rental.state === 'booked'
                                        ? 'Not started'
                                        : days(rental.days)}
                                    {rental.planned !== null && (
                                        <div>
                                            {round(rental.planned)} by due date
                                        </div>
                                    )}
                                </div>
                            </td>
                            <td>
                                <State value={rental.state} />
                            </td>
                            <td className="text-end">
                                {['out', 'late'].includes(rental.state) && (
                                    <GiveBack rental={rental} today={today} />
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            <Pager pages={rentals} />
        </AdminPage>
    );
}

RentalsIndex.layout = { breadcrumbs: [{ title: 'Rentals', href: URL }] };
