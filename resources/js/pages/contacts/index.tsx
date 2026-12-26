import { Head, Link } from '@inertiajs/react';
import { Download } from 'lucide-react';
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
import { place, tel, whatsapp, when } from '@/lib/admin';

const URL = '/dashboard/contacts';

type Contact = {
    id: number;
    name: string;
    company: string | null;
    phone: string;
    email: string;
    emirate: string;
    requests: number;
    created_at: string;
};

export default function ContactsIndex({
    contacts,
    filters,
}: {
    contacts: Paginated<Contact>;
    filters: { q: string };
}) {
    return (
        <AdminPage
            title="Contacts"
            description="Everyone who has asked for a quote, with the details from their latest request."
            actions={
                <Button variant="outline" asChild>
                    <a
                        href={`${URL}/export${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ''}`}
                    >
                        <Download aria-hidden="true" />
                        Download as spreadsheet
                    </a>
                </Button>
            }
        >
            <Head title="Contacts" />
            <SearchBox
                value={filters.q}
                placeholder="Name, company, phone or email"
                onSearch={(q) => visit(URL, { q })}
            />

            {contacts.data.length === 0 ? (
                <Empty>
                    {filters.q
                        ? 'No contacts match this.'
                        : 'No contacts yet. People are added when they send a quote request.'}
                </Empty>
            ) : (
                <Table
                    headings={[
                        'Name',
                        'Phone',
                        'Email',
                        'Emirate',
                        'Requests',
                        'Last request',
                    ]}
                >
                    {contacts.data.map((contact) => (
                        <tr key={contact.id}>
                            <td>
                                <span className="font-medium">
                                    {contact.name}
                                </span>
                                <div className="text-muted-foreground">
                                    {contact.company ?? '—'}
                                </div>
                            </td>
                            <td className="whitespace-nowrap">
                                <a
                                    href={tel(contact.phone)}
                                    className="underline-offset-4 hover:underline"
                                >
                                    {contact.phone}
                                </a>
                                <div>
                                    <a
                                        href={whatsapp(contact.phone)}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-muted-foreground underline-offset-4 hover:underline"
                                    >
                                        WhatsApp
                                    </a>
                                </div>
                            </td>
                            <td>
                                <a
                                    href={`mailto:${contact.email}`}
                                    className="underline-offset-4 hover:underline"
                                >
                                    {contact.email}
                                </a>
                            </td>
                            <td>{place(contact.emirate)}</td>
                            <td className="tabular-nums">{contact.requests}</td>
                            <td className="whitespace-nowrap">
                                <Link
                                    href={`/dashboard/quotes/${contact.id}`}
                                    className="underline-offset-4 hover:underline"
                                >
                                    {when(contact.created_at)}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </Table>
            )}
            <Pager pages={contacts} />
        </AdminPage>
    );
}

ContactsIndex.layout = {
    breadcrumbs: [{ title: 'Contacts', href: URL }],
};
