import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    KeyRound,
    Mail,
    MessageCircle,
    Phone,
    Send,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
    AdminPage,
    Choice,
    ConfirmDelete,
    Field,
    Panel,
    State,
    Tabs,
    Textarea,
} from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { machinesOf, place, tel, whatsapp, when, words } from '@/lib/admin';
import { craneName, day, money, PER, periodOf } from '@/lib/rentals';
import type { Period, Rental } from '@/lib/rentals';

export type Quote = {
    id: number;
    reference: string;
    customer_type: string;
    name: string;
    company: string | null;
    phone: string;
    email: string;
    equipment: string;
    more_equipment: string[] | null;
    duration: string;
    start_date: string | null;
    emirate: string;
    site_location: string | null;
    load_tonnes: number | null;
    with_operator: boolean;
    message: string | null;
    locale: string;
    status: string;
    notes: string | null;
    /** The advert that brought them, from the marketing cookie. */
    source: string | null;
    quoted_rate: number | null;
    quoted_period: Period | null;
    emailed_at: string | null;
    email_error: string | null;
    created_at: string;
};

export default function QuoteShow({
    quote,
    statuses,
    rentals,
    others,
}: {
    quote: Quote;
    rentals: Rental[];
    statuses: string[];
    others: Pick<
        Quote,
        | 'id'
        | 'reference'
        | 'equipment'
        | 'more_equipment'
        | 'status'
        | 'created_at'
    >[];
}) {
    const url = `/dashboard/quotes/${quote.id}`;
    const notes = useForm({ notes: quote.notes ?? '' });
    const price = useForm({
        quoted_rate: quote.quoted_rate?.toString() ?? '',
        quoted_period: quote.quoted_period ?? periodOf(quote.duration),
    });
    const [sending, setSending] = useState(false);
    const subject = encodeURIComponent(`Your quote request ${quote.reference}`);

    const details: [string, string][] = [
        ['Machines', machinesOf(quote)],
        ['Hire term', words(quote.duration)],
        ['Start date', quote.start_date ?? '—'],
        ['Load', quote.load_tonnes ? `${quote.load_tonnes} t` : '—'],
        ['Emirate', place(quote.emirate)],
        ['Site', quote.site_location ?? '—'],
        // Only on requests from before the form stopped asking.
        ...(quote.with_operator
            ? [['Operator asked for', 'Yes'] as [string, string]]
            : []),
        ['Customer', words(quote.customer_type)],
        ['Came from', quote.source ?? '—'],
        ['Language', quote.locale === 'ar' ? 'Arabic' : 'English'],
    ];

    return (
        <AdminPage
            title={quote.name}
            description={`${quote.reference} · received ${when(quote.created_at)}`}
            actions={
                <>
                    <Button asChild>
                        <a href={tel(quote.phone)}>
                            <Phone aria-hidden="true" />
                            Call
                        </a>
                    </Button>
                    <Button variant="outline" asChild>
                        <a
                            href={whatsapp(quote.phone)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MessageCircle aria-hidden="true" />
                            WhatsApp
                        </a>
                    </Button>
                    <Button variant="outline" asChild>
                        <a href={`mailto:${quote.email}?subject=${subject}`}>
                            <Mail aria-hidden="true" />
                            Reply by email
                        </a>
                    </Button>
                </>
            }
        >
            <Head title={`${quote.reference} · ${quote.name}`} />

            <Panel title="Where it stands">
                <Tabs
                    label="Status"
                    value={quote.status}
                    onChange={(status) =>
                        router.patch(url, { status }, { preserveScroll: true })
                    }
                    items={statuses.map((status) => ({
                        value: status,
                        label: words(status),
                    }))}
                />
                <div className="mt-6 grid gap-x-10 gap-y-6 border-t pt-6 md:grid-cols-2">
                    <form
                        className="grid content-start gap-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            price.patch(url, {
                                preserveScroll: true,
                                onSuccess: () => price.setDefaults(),
                            });
                        }}
                    >
                        <Field
                            id="quoted_rate"
                            label="Price you quoted, in AED"
                            hint="Saving a price marks a new request as quoted."
                            error={
                                price.errors.quoted_rate ??
                                price.errors.quoted_period
                            }
                        >
                            <div className="flex flex-wrap gap-2">
                                <Input
                                    id="quoted_rate"
                                    type="number"
                                    min={1}
                                    step="0.01"
                                    inputMode="decimal"
                                    className="w-36"
                                    value={price.data.quoted_rate}
                                    onChange={(event) =>
                                        price.setData(
                                            'quoted_rate',
                                            event.target.value,
                                        )
                                    }
                                />
                                <Choice
                                    aria-label="Price is for"
                                    className="w-32"
                                    value={price.data.quoted_period}
                                    onChange={(event) =>
                                        price.setData(
                                            'quoted_period',
                                            event.target.value as Period,
                                        )
                                    }
                                >
                                    {(Object.keys(PER) as Period[]).map(
                                        (period) => (
                                            <option key={period} value={period}>
                                                a {PER[period]}
                                            </option>
                                        ),
                                    )}
                                </Choice>
                                <Button
                                    variant="outline"
                                    disabled={
                                        price.processing || !price.isDirty
                                    }
                                >
                                    Save price
                                </Button>
                            </div>
                        </Field>
                    </form>
                    <div className="grid content-start gap-3 text-sm">
                        <p className="font-medium">Rental</p>
                        {rentals.map((rental) => (
                            <Link
                                key={rental.id}
                                href={`/dashboard/rentals/${rental.id}/edit`}
                                className="-mx-2 flex items-center justify-between gap-4 rounded-md px-2 py-1.5 hover:bg-muted"
                            >
                                <span>
                                    <span className="block font-medium">
                                        {craneName(rental.crane)}
                                    </span>
                                    <span className="text-muted-foreground">
                                        {day(rental.starts_on)},{' '}
                                        {money(rental.rate)} a{' '}
                                        {PER[rental.period]}
                                    </span>
                                </span>
                                <State value={rental.state} />
                            </Link>
                        ))}
                        {rentals.length === 0 && (
                            <p className="text-muted-foreground">
                                When they say yes, record the crane, dates and
                                price. This also marks the request as won.
                            </p>
                        )}
                        <Button
                            className="w-fit"
                            variant={
                                rentals.length === 0 && quote.status !== 'lost'
                                    ? 'default'
                                    : 'outline'
                            }
                            onClick={() => router.post(`${url}/customer`)}
                        >
                            <KeyRound aria-hidden="true" />
                            {rentals.length === 0
                                ? 'Rent out a machine'
                                : 'Rent out another machine'}
                        </Button>
                    </div>
                </div>
            </Panel>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="grid gap-6">
                    <Panel title="The job">
                        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-3">
                            {details.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-muted-foreground">
                                        {label}
                                    </dt>
                                    <dd
                                        className="mt-0.5 font-medium"
                                        dir="auto"
                                    >
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        {quote.message && (
                            <div className="mt-5 border-t pt-5 text-sm">
                                <p className="text-muted-foreground">Message</p>
                                <p
                                    className="mt-1 leading-relaxed whitespace-pre-wrap"
                                    dir="auto"
                                >
                                    {quote.message}
                                </p>
                            </div>
                        )}
                    </Panel>

                    <Panel title="Notes">
                        <form
                            className="grid gap-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                notes.patch(url, {
                                    preserveScroll: true,
                                    onSuccess: () => notes.setDefaults(),
                                });
                            }}
                        >
                            <Field
                                id="notes"
                                label="What was said, and what to do next"
                                hint="Only staff see these."
                                error={notes.errors.notes}
                            >
                                <Textarea
                                    id="notes"
                                    rows={4}
                                    dir="auto"
                                    value={notes.data.notes}
                                    onChange={(event) =>
                                        notes.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                            <Button
                                className="w-fit"
                                disabled={notes.processing || !notes.isDirty}
                            >
                                Save notes
                            </Button>
                        </form>
                    </Panel>
                </div>

                <div className="grid gap-6">
                    <Panel title="Contact">
                        <dl className="grid gap-3 text-sm">
                            {[
                                ['Company', quote.company ?? '—'],
                                ['Phone', quote.phone],
                                ['Email', quote.email],
                            ].map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-muted-foreground">
                                        {label}
                                    </dt>
                                    <dd className="font-medium break-words select-all">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </Panel>

                    <Panel title="Email to staff">
                        <p className="text-sm text-muted-foreground">
                            {quote.emailed_at
                                ? `Sent ${when(quote.emailed_at)}.`
                                : (quote.email_error ?? 'Not sent.')}
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            className="mt-3"
                            disabled={sending}
                            onClick={() =>
                                router.post(
                                    `${url}/email`,
                                    {},
                                    {
                                        preserveScroll: true,
                                        onStart: () => setSending(true),
                                        onFinish: () => setSending(false),
                                    },
                                )
                            }
                        >
                            <Send aria-hidden="true" />
                            {sending
                                ? 'Sending…'
                                : quote.emailed_at
                                  ? 'Send again'
                                  : 'Send now'}
                        </Button>
                    </Panel>

                    {others.length > 0 && (
                        <Panel title="Other requests from them">
                            <ul className="grid gap-3 text-sm">
                                {others.map((other) => (
                                    <li
                                        key={other.id}
                                        className="flex items-start justify-between gap-3"
                                    >
                                        <Link
                                            href={`/dashboard/quotes/${other.id}`}
                                            className="font-medium underline-offset-4 hover:underline"
                                        >
                                            {machinesOf(other)}
                                            <span className="block font-normal text-muted-foreground">
                                                {when(other.created_at)}
                                            </span>
                                        </Link>
                                        <State value={other.status} />
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    )}

                    <ConfirmDelete
                        url={url}
                        title={`Delete ${quote.reference}?`}
                        body="The request and the customer's details in it are removed for good."
                    >
                        <Button
                            variant="ghost"
                            size="sm"
                            className="w-fit text-muted-foreground"
                        >
                            <Trash2 aria-hidden="true" />
                            Delete this request
                        </Button>
                    </ConfirmDelete>
                </div>
            </div>
        </AdminPage>
    );
}

QuoteShow.layout = {
    breadcrumbs: [
        { title: 'Quote requests', href: '/dashboard/quotes' },
        { title: 'Request', href: '#' },
    ],
};
