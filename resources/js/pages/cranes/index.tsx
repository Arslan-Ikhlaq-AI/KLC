import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { AdminPage, Empty, State, Table } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { words } from '@/lib/admin';
import { day, money, PER, round } from '@/lib/rentals';
import type { Crane, Period } from '@/lib/rentals';

const URL = '/dashboard/cranes';

type Row = Crane & {
    state: string;
    rental: { id: number; customer: string; due_on: string | null } | null;
    month: number;
    total: number;
};

export default function CranesIndex({ cranes }: { cranes: Row[] }) {
    return (
        <AdminPage
            title="Machines"
            description="Every machine you rent out, and who has it now."
            actions={
                <Button asChild>
                    <Link href={`${URL}/create`}>
                        <Plus aria-hidden="true" />
                        Add a machine
                    </Link>
                </Button>
            }
        >
            <Head title="Machines" />
            {cranes.length === 0 ? (
                <Empty>
                    No machines yet. Add each machine once, then rent it out
                    from here.
                </Empty>
            ) : (
                <Table
                    headings={[
                        'Machine',
                        'Now',
                        'Usual prices',
                        'This month',
                        'All time',
                        '',
                    ]}
                >
                    {cranes.map((crane) => (
                        <tr key={crane.id}>
                            <td>
                                <Link
                                    href={`${URL}/${crane.id}/edit`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {crane.name}
                                </Link>
                                <div className="text-muted-foreground">
                                    {words(crane.category)},{' '}
                                    {crane.number ?? 'no number'}
                                </div>
                            </td>
                            <td>
                                <State value={crane.state} />
                                {crane.rental && (
                                    <Link
                                        href={`/dashboard/rentals/${crane.rental.id}/edit`}
                                        className="mt-1 block text-muted-foreground underline-offset-4 hover:underline"
                                    >
                                        <bdi>{crane.rental.customer}</bdi>
                                        {crane.rental.due_on &&
                                            `, due ${day(crane.rental.due_on)}`}
                                    </Link>
                                )}
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {(['daily', 'weekly', 'monthly'] as Period[])
                                    .filter((period) => crane[`${period}_rate`])
                                    .map((period) => (
                                        <div key={period}>
                                            {money(
                                                crane[`${period}_rate`] ?? 0,
                                            )}{' '}
                                            <span className="text-muted-foreground">
                                                a {PER[period]}
                                            </span>
                                        </div>
                                    ))}
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {round(crane.month)}
                            </td>
                            <td className="whitespace-nowrap tabular-nums">
                                {round(crane.total)}
                            </td>
                            <td className="text-end">
                                {crane.state === 'free' && (
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={`/dashboard/rentals/create?crane=${crane.id}`}
                                        >
                                            Rent out
                                        </Link>
                                    </Button>
                                )}
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
        </AdminPage>
    );
}

CranesIndex.layout = { breadcrumbs: [{ title: 'Machines', href: URL }] };
