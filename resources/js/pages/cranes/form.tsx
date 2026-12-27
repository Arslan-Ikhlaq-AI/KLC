import { Head, useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import {
    AdminPage,
    Choice,
    ConfirmDelete,
    Field,
    Panel,
    Textarea,
} from '@/components/admin/parts';
import { History } from '@/components/admin/rentals';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { words } from '@/lib/admin';
import type { Crane, Rental } from '@/lib/rentals';

const URL = '/dashboard/cranes';

export default function CraneForm({
    crane,
    rentals,
    categories,
}: {
    crane: Crane | null;
    /** The kinds of machine listed on the site, by slug. */
    categories: string[];
    rentals: Rental[];
}) {
    const form = useForm({
        name: crane?.name ?? '',
        category: crane?.category ?? 'mobile-cranes',
        number: crane?.number ?? '',
        tonnes: crane?.tonnes?.toString() ?? '',
        daily_rate: crane?.daily_rate?.toString() ?? '',
        weekly_rate: crane?.weekly_rate?.toString() ?? '',
        monthly_rate: crane?.monthly_rate?.toString() ?? '',
        condition: crane?.condition ?? 'ready',
        notes: crane?.notes ?? '',
    });
    const { data, setData, errors } = form;

    const bind = (key: keyof typeof data) => ({
        id: key,
        value: data[key],
        'aria-invalid': errors[key] ? true : undefined,
        onChange: (event: { target: { value: string } }) =>
            setData(key, event.target.value),
    });
    const price = {
        type: 'number',
        min: 1,
        step: '0.01',
        inputMode: 'decimal',
    } as const;

    return (
        <AdminPage narrow title={crane ? crane.name : 'Add a machine'}>
            <Head title={crane ? crane.name : 'Add a machine'} />
            <form
                className="grid gap-6"
                onSubmit={(event) => {
                    event.preventDefault();

                    if (crane) {
                        form.put(`${URL}/${crane.id}`);
                    } else {
                        form.post(URL);
                    }
                }}
            >
                <Panel title="The machine">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            id="name"
                            label="Name"
                            error={errors.name}
                            className="sm:col-span-2"
                        >
                            <Input
                                {...bind('name')}
                                required
                                placeholder="100 t mobile crane"
                            />
                        </Field>
                        <Field
                            id="category"
                            label="Kind of machine"
                            error={errors.category}
                            className="sm:col-span-2"
                        >
                            <Choice {...bind('category')}>
                                {categories.map((category) => (
                                    <option key={category} value={category}>
                                        {words(category)}
                                    </option>
                                ))}
                            </Choice>
                        </Field>
                        <Field
                            id="number"
                            label="Plate or fleet number"
                            hint="Tells two machines of the same kind apart."
                            error={errors.number}
                        >
                            <Input {...bind('number')} />
                        </Field>
                        <Field
                            id="tonnes"
                            label="Size in tonnes, if it has one"
                            error={errors.tonnes}
                        >
                            <Input {...bind('tonnes')} type="number" min={1} />
                        </Field>
                        <Field
                            id="condition"
                            label="Condition"
                            hint="A sold machine keeps its past rentals in the totals."
                            error={errors.condition}
                        >
                            <Choice {...bind('condition')}>
                                <option value="ready">Ready to rent</option>
                                <option value="workshop">
                                    In the workshop
                                </option>
                                <option value="sold">Sold</option>
                            </Choice>
                        </Field>
                    </div>
                </Panel>
                <Panel
                    title="Usual prices, in AED"
                    description="Filled in for you when you rent it out. You can change the price for each customer."
                >
                    <div className="grid gap-5 sm:grid-cols-3">
                        <Field
                            id="daily_rate"
                            label="A day"
                            error={errors.daily_rate}
                        >
                            <Input {...bind('daily_rate')} {...price} />
                        </Field>
                        <Field
                            id="weekly_rate"
                            label="A week"
                            error={errors.weekly_rate}
                        >
                            <Input {...bind('weekly_rate')} {...price} />
                        </Field>
                        <Field
                            id="monthly_rate"
                            label="A month"
                            error={errors.monthly_rate}
                        >
                            <Input {...bind('monthly_rate')} {...price} />
                        </Field>
                    </div>
                </Panel>
                <Panel>
                    <Field id="notes" label="Notes" error={errors.notes}>
                        <Textarea {...bind('notes')} rows={3} dir="auto" />
                    </Field>
                </Panel>
                <Button className="w-fit" disabled={form.processing}>
                    {crane ? 'Save' : 'Add machine'}
                </Button>
            </form>

            {crane && <History rentals={rentals} by="customer" />}
            {crane && rentals.length === 0 && (
                <ConfirmDelete
                    url={`${URL}/${crane.id}`}
                    title={`Delete ${crane.name}?`}
                    body="It has no rentals, so no totals change."
                >
                    <Button
                        variant="ghost"
                        size="sm"
                        className="w-fit text-muted-foreground"
                    >
                        <Trash2 aria-hidden="true" />
                        Delete this machine
                    </Button>
                </ConfirmDelete>
            )}
        </AdminPage>
    );
}

CraneForm.layout = {
    breadcrumbs: [
        { title: 'Machines', href: URL },
        { title: 'Machine', href: '#' },
    ],
};
