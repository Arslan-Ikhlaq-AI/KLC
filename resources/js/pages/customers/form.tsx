import { Head, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import {
    AdminPage,
    ConfirmDelete,
    Field,
    Panel,
    Textarea,
} from '@/components/admin/parts';
import { History } from '@/components/admin/rentals';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { customerName } from '@/lib/rentals';
import type { Customer, Rental } from '@/lib/rentals';

const URL = '/dashboard/customers';

export default function CustomerForm({
    customer,
    rentals,
}: {
    customer: Customer | null;
    rentals: Rental[];
}) {
    const form = useForm({
        name: customer?.name ?? '',
        company: customer?.company ?? '',
        phone: customer?.phone ?? '',
        email: customer?.email ?? '',
        notes: customer?.notes ?? '',
    });
    const { data, setData, errors } = form;
    const title = customer ? customerName(customer) : 'Add a customer';

    const bind = (key: keyof typeof data) => ({
        id: key,
        value: data[key],
        'aria-invalid': errors[key] ? true : undefined,
        onChange: (event: { target: { value: string } }) =>
            setData(key, event.target.value),
    });

    return (
        <AdminPage narrow title={title}>
            <Head title={title} />
            <form
                className="grid gap-6"
                onSubmit={(event) => {
                    event.preventDefault();

                    if (customer) {
                        form.put(`${URL}/${customer.id}`);
                    } else {
                        form.post(URL);
                    }
                }}
            >
                <Panel title="Details">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            id="name"
                            label="Contact person"
                            error={errors.name}
                        >
                            <Input {...bind('name')} required dir="auto" />
                        </Field>
                        <Field
                            id="company"
                            label="Company"
                            error={errors.company}
                        >
                            <Input {...bind('company')} dir="auto" />
                        </Field>
                        <Field id="phone" label="Phone" error={errors.phone}>
                            <Input {...bind('phone')} type="tel" />
                        </Field>
                        <Field id="email" label="Email" error={errors.email}>
                            <Input {...bind('email')} type="email" />
                        </Field>
                        <Field
                            id="notes"
                            label="Notes"
                            error={errors.notes}
                            className="sm:col-span-2"
                        >
                            <Textarea {...bind('notes')} rows={3} dir="auto" />
                        </Field>
                    </div>
                </Panel>
                <Button className="w-fit" disabled={form.processing}>
                    {customer ? 'Save' : 'Add customer'}
                </Button>
            </form>

            {customer && <History rentals={rentals} by="crane" />}
            {customer && rentals.length === 0 && (
                <ConfirmDelete
                    url={`${URL}/${customer.id}`}
                    title={`Delete ${title}?`}
                    body="They have no rentals, so no totals change."
                >
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-fit text-muted-foreground"
                    >
                        <Trash2 aria-hidden="true" />
                        Delete this customer
                    </Button>
                </ConfirmDelete>
            )}
        </AdminPage>
    );
}

CustomerForm.layout = {
    breadcrumbs: [
        { title: 'Customers', href: URL },
        { title: 'Customer', href: '#' },
    ],
};
