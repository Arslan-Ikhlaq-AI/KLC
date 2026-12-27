import { Head, Link, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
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
import { place, words } from '@/lib/admin';
import {
    craneName,
    customerName,
    days,
    money,
    month,
    PER,
    periodOf,
    round,
} from '@/lib/rentals';
import type { Crane, Customer, Period, Rental } from '@/lib/rentals';
import type { Quote } from '../quotes/show';

const URL = '/dashboard/rentals';

const CHARGED: Record<Period, string> = {
    daily: 'Every day out is charged, the first and the last included.',
    weekly: 'Part of a week is charged by the day, at a seventh of this price.',
    monthly:
        'A month runs from the day it goes out, such as 15 January to 14 February. Part of a month is charged by the day.',
};

export default function RentalForm({
    rental,
    chosen,
    quote,
    today,
    cranes,
    customers,
    months,
}: {
    rental: Rental | null;
    chosen: { crane: number | null; customer: number | null } | null;
    /** The request this rental comes from, which fills in the form. */
    quote: Quote | null;
    today: string;
    cranes: Crane[];
    customers: Pick<Customer, 'id' | 'name' | 'company'>[];
    months: { day: string; days: number; total: number }[];
}) {
    const usual = (craneId: string, period: Period): string =>
        cranes
            .find((crane) => String(crane.id) === craneId)
            ?.[`${period}_rate`]?.toString() ?? '';
    const known = (list: { id: number }[], id?: number | null) =>
        list.some((item) => item.id === id) ? String(id) : '';
    const firstCrane = known(cranes, rental?.crane_id ?? chosen?.crane);

    const firstPeriod: Period =
        rental?.period ??
        (quote ? (quote.quoted_period ?? periodOf(quote.duration)) : 'daily');
    const [adding, setAdding] = useState(!rental && customers.length === 0);
    const form = useForm({
        crane_id: firstCrane,
        customer_id: known(customers, rental?.customer_id ?? chosen?.customer),
        new_customer: { name: '', company: '', phone: '' },
        period: firstPeriod,
        rate:
            (rental?.rate ?? quote?.quoted_rate)?.toString() ??
            usual(firstCrane, firstPeriod),
        starts_on:
            rental?.starts_on ??
            (quote?.start_date && quote.start_date > today
                ? quote.start_date
                : today),
        due_on: rental?.due_on ?? '',
        returned_on: rental?.returned_on ?? '',
        site:
            rental?.site ??
            (quote ? (quote.site_location ?? place(quote.emirate)) : ''),
        notes: rental?.notes ?? '',
    });
    const { data, setData } = form;
    const errors = form.errors as Record<string, string | undefined>;

    /** A price nobody has typed follows the crane and the period. */
    const reprice = (craneId: string, period: Period) =>
        setData((now) => ({
            ...now,
            crane_id: craneId,
            period,
            rate:
                now.rate === '' || now.rate === usual(now.crane_id, now.period)
                    ? usual(craneId, period)
                    : now.rate,
        }));

    type Text = 'starts_on' | 'due_on' | 'returned_on' | 'site' | 'notes';
    const bind = (key: Text) => ({
        id: key,
        value: data[key],
        'aria-invalid': errors[key] ? true : undefined,
        onChange: (event: { target: { value: string } }) =>
            setData(key, event.target.value),
    });
    const person = (key: 'name' | 'company' | 'phone') => ({
        id: `new_${key}`,
        value: data.new_customer[key],
        onChange: (event: { target: { value: string } }) =>
            setData('new_customer', {
                ...data.new_customer,
                [key]: event.target.value,
            }),
    });
    const title = rental ? craneName(rental.crane) : 'Rent out a machine';

    if (cranes.length === 0) {
        return (
            <AdminPage narrow title={title}>
                <Head title={title} />
                <Panel>
                    <p className="mb-4 text-sm">
                        Add your first crane, then you can rent it out.
                    </p>
                    <Button asChild>
                        <Link href="/dashboard/cranes/create">
                            Add a machine
                        </Link>
                    </Button>
                </Panel>
            </AdminPage>
        );
    }

    return (
        <AdminPage
            narrow
            title={title}
            description={
                rental ? (
                    <>
                        With <bdi>{customerName(rental.customer)}</bdi>
                        {rental.quote_request && (
                            <>
                                , from quote request{' '}
                                <Link
                                    href={`/dashboard/quotes/${rental.quote_request.id}`}
                                    className="underline underline-offset-4"
                                >
                                    {rental.quote_request.reference}
                                </Link>
                            </>
                        )}
                    </>
                ) : (
                    quote && (
                        <>
                            For <bdi>{quote.name}</bdi>, who asked for{' '}
                            {words(quote.duration).toLowerCase()} hire
                            {quote.load_tonnes &&
                                ` to lift ${quote.load_tonnes} t`}{' '}
                            in {place(quote.emirate)}. Choose the crane and
                            check the rest.
                        </>
                    )
                )
            }
        >
            <Head title={title} />

            {rental && (
                <section className="rounded-xl bg-coal p-5 text-white sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p>
                            <strong className="block font-display text-3xl font-bold tabular-nums">
                                {round(rental.total)}
                            </strong>
                            <span className="text-sm text-white/75">
                                {days(rental.days)} at {money(rental.rate)} a{' '}
                                {PER[rental.period]}
                                {rental.planned !== null &&
                                    `. ${round(rental.planned)} by the day it is due back.`}
                            </span>
                        </p>
                        <State value={rental.state} />
                    </div>
                    {months.length > 1 && (
                        <dl className="mt-5 grid gap-x-8 gap-y-2 border-t border-white/15 pt-4 text-sm sm:grid-cols-2">
                            {months.map((row) => (
                                <div
                                    key={row.day}
                                    className="flex justify-between gap-4"
                                >
                                    <dt className="text-white/75">
                                        {month(row.day)}, {days(row.days)}
                                    </dt>
                                    <dd className="tabular-nums">
                                        {round(row.total)}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </section>
            )}

            <form
                className="grid gap-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.transform((now) => ({
                        ...now,
                        customer_id: adding ? '' : now.customer_id,
                        new_customer: adding ? now.new_customer : null,
                        ...(rental ? {} : { quote_request_id: quote?.id }),
                    }));

                    if (rental) {
                        form.put(`${URL}/${rental.id}`, {
                            preserveScroll: true,
                        });
                    } else {
                        form.post(URL);
                    }
                }}
            >
                <Panel title="Who takes which machine">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            id="crane_id"
                            label="Machine"
                            error={errors.crane_id}
                        >
                            <Choice
                                id="crane_id"
                                required
                                value={data.crane_id}
                                aria-invalid={
                                    errors.crane_id ? true : undefined
                                }
                                onChange={(event) =>
                                    reprice(event.target.value, data.period)
                                }
                            >
                                <option value="">Choose a machine</option>
                                {cranes.map((crane) => (
                                    <option key={crane.id} value={crane.id}>
                                        {craneName(crane)}
                                        {crane.condition === 'workshop' &&
                                            ', in the workshop'}
                                    </option>
                                ))}
                            </Choice>
                        </Field>
                        {!adding && (
                            <Field
                                id="customer_id"
                                label="Customer"
                                error={errors.customer_id}
                            >
                                <Choice
                                    id="customer_id"
                                    required
                                    value={data.customer_id}
                                    onChange={(event) =>
                                        setData(
                                            'customer_id',
                                            event.target.value,
                                        )
                                    }
                                >
                                    <option value="">Choose a customer</option>
                                    {customers.map((customer) => (
                                        <option
                                            key={customer.id}
                                            value={customer.id}
                                        >
                                            {customerName(customer)}
                                            {customer.company &&
                                                `, ${customer.name}`}
                                        </option>
                                    ))}
                                </Choice>
                                <button
                                    type="button"
                                    className="w-fit cursor-pointer text-sm underline underline-offset-4"
                                    onClick={() => setAdding(true)}
                                >
                                    Add a new customer
                                </button>
                            </Field>
                        )}
                    </div>
                    {adding && (
                        <fieldset className="mt-5 border-t pt-5">
                            <legend className="sr-only">New customer</legend>
                            <div className="grid gap-5 sm:grid-cols-3">
                                <Field
                                    id="new_name"
                                    label="New customer's name"
                                    error={
                                        errors['new_customer.name'] ??
                                        errors.customer_id
                                    }
                                >
                                    <Input
                                        {...person('name')}
                                        required
                                        dir="auto"
                                    />
                                </Field>
                                <Field
                                    id="new_company"
                                    label="Company"
                                    error={errors['new_customer.company']}
                                >
                                    <Input {...person('company')} dir="auto" />
                                </Field>
                                <Field
                                    id="new_phone"
                                    label="Phone"
                                    error={errors['new_customer.phone']}
                                >
                                    <Input {...person('phone')} type="tel" />
                                </Field>
                            </div>
                            {customers.length > 0 && (
                                <button
                                    type="button"
                                    className="mt-3 cursor-pointer text-sm underline underline-offset-4"
                                    onClick={() => setAdding(false)}
                                >
                                    Choose an existing customer
                                </button>
                            )}
                        </fieldset>
                    )}
                </Panel>

                <Panel title="Price">
                    <p className="mb-2 text-sm font-medium">Rented by the</p>
                    <Tabs
                        label="Rented by the"
                        value={data.period}
                        onChange={(period) =>
                            reprice(data.crane_id, period as Period)
                        }
                        items={(Object.keys(PER) as Period[]).map((period) => ({
                            value: period,
                            label: PER[period].replace(/^\w/, (letter) =>
                                letter.toUpperCase(),
                            ),
                        }))}
                    />
                    <Field
                        id="rate"
                        label={`Price a ${PER[data.period]}, in AED`}
                        hint={CHARGED[data.period]}
                        error={errors.rate}
                        className="mt-5"
                    >
                        <Input
                            id="rate"
                            type="number"
                            min={1}
                            step="0.01"
                            inputMode="decimal"
                            required
                            className="max-w-60"
                            value={data.rate}
                            aria-invalid={errors.rate ? true : undefined}
                            onChange={(event) =>
                                setData('rate', event.target.value)
                            }
                        />
                    </Field>
                </Panel>

                <Panel title="Dates">
                    <div className="grid gap-5 sm:grid-cols-3">
                        <Field
                            id="starts_on"
                            label="Goes out"
                            error={errors.starts_on}
                        >
                            <Input
                                {...bind('starts_on')}
                                type="date"
                                required
                            />
                        </Field>
                        <Field
                            id="due_on"
                            label="Due back"
                            hint="Leave empty if you do not know."
                            error={errors.due_on}
                        >
                            <Input
                                {...bind('due_on')}
                                type="date"
                                min={data.starts_on}
                            />
                        </Field>
                        <Field
                            id="returned_on"
                            label="Came back"
                            hint="Leave empty while it is still out."
                            error={errors.returned_on}
                        >
                            <Input
                                {...bind('returned_on')}
                                type="date"
                                min={data.starts_on}
                                max={today}
                            />
                        </Field>
                    </div>
                </Panel>

                <Panel>
                    <div className="grid gap-5">
                        <Field id="site" label="Site" error={errors.site}>
                            <Input {...bind('site')} dir="auto" />
                        </Field>
                        <Field id="notes" label="Notes" error={errors.notes}>
                            <Textarea {...bind('notes')} rows={3} dir="auto" />
                        </Field>
                    </div>
                </Panel>

                <Button className="w-fit" disabled={form.processing}>
                    {rental ? 'Save' : 'Save rental'}
                </Button>
            </form>

            {rental && (
                <ConfirmDelete
                    url={`${URL}/${rental.id}`}
                    title="Delete this rental?"
                    body={`${round(rental.total)} is taken out of the monthly totals. If the crane is back, enter the day it came back instead.`}
                >
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-fit text-muted-foreground"
                    >
                        <Trash2 aria-hidden="true" />
                        Delete this rental
                    </Button>
                </ConfirmDelete>
            )}
        </AdminPage>
    );
}

RentalForm.layout = {
    breadcrumbs: [
        { title: 'Rentals', href: URL },
        { title: 'Rental', href: '#' },
    ],
};
