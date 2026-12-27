import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import {
    AdminPage,
    Empty,
    Pager,
    SearchBox,
    Table,
    visit,
} from '@/components/admin/parts';
import type { Paginated } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { tel, whatsapp } from '@/lib/admin';
import { customerName, round } from '@/lib/rentals';
import type { Customer } from '@/lib/rentals';

const URL = '/dashboard/customers';

type Row = Customer & { out: number; rentals: number; total: number };

export default function CustomersIndex({
    customers,
    filters,
}: {
    customers: Paginated<Row>;
    filters: { q: string };
}) {
    return (
        <AdminPage
            title="Customers"
            description="The people and companies you rent machines to."
            actions={
                <Button asChild>
                    <Link href={`${URL}/create`}>
                        <Plus aria-hidden="true" />
                        Add a customer
                    </Link>
                </Button>
            }
        >
            <Head title="Customers" />
            <SearchBox
                value={filters.q}
                placeholder="Name, company, phone or email"
                onSearch={(q) => visit(URL, { q })}
            />
            {customers.data.length === 0 ? (
                <Empty>
                    {filters.q
                        ? 'No customers match this.'
                        : 'No customers yet. Add one here, or while you rent out a machine.'}
                </Empty>
            ) : (
                <Table
                    headings={[
                        'Customer',
                        'Contact',
                        'Has now',
                        'Rentals',
                        'All time',
                        '',
                    ]}
                >
                    {customers.data.map((customer) => (
                        <tr key={customer.id}>
                            <td>
                                <Link
                                    href={`${URL}/${customer.id}/edit`}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    <bdi>{customerName(customer)}</bdi>
                                </Link>
                                {customer.company && (
                                    <div className="text-muted-foreground">
                                        <bdi>{customer.name}</bdi>
                                    </div>
                                )}
                            </td>
                            <td>
                                {customer.phone ? (
                                    <span className="whitespace-nowrap">
                                        <a
                                            href={tel(customer.phone)}
                                            className="underline-offset-4 hover:underline"
                                        >
                                            {customer.phone}
                                        </a>{' '}
                                        <a
                                            href={whatsapp(customer.phone)}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="ms-2 text-muted-foreground underline-offset-4 hover:underline"
                                        >
                                            WhatsApp
                                        </a>
                                    </span>
                                ) : (
                                    '—'
                                )}
                                {customer.email && (
                                    <a
                                        href={`mailto:${customer.email}`}
                                        className="block text-muted-foreground underline-offset-4 hover:underline"
                                    >
                                        {customer.email}
                                    </a>
                                )}
                            </td>
                            <td>
                                {customer.out === 0
                                    ? '—'
                                    : `${customer.out} ${customer.out === 1 ? 'machine' : 'machines'}`}
                            </td>
                            <td className="tabular-nums">{customer.rentals}</td>
                            <td className="whitespace-nowrap tabular-nums">
                                {round(customer.total)}
                            </td>
                            <td className="text-end">
                                <Button variant="outline" size="sm" asChild>
                                    <Link
                                        href={`/dashboard/rentals/create?customer=${customer.id}`}
                                    >
                                        Rent out
                                    </Link>
                                </Button>
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            <Pager pages={customers} />
        </AdminPage>
    );
}

CustomersIndex.layout = { breadcrumbs: [{ title: 'Customers', href: URL }] };
