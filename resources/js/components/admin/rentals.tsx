import { Link, useForm } from '@inertiajs/react';
import { Undo2 } from 'lucide-react';
import { useState } from 'react';
import { Field, Panel, State } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
    craneName,
    customerName,
    day,
    days,
    money,
    PER,
    round,
} from '@/lib/rentals';
import type { Rental } from '@/lib/rentals';

/** Asks which day the crane came back, and closes the rental. */
export function GiveBack({ rental, today }: { rental: Rental; today: string }) {
    const [open, setOpen] = useState(false);
    const form = useForm({ returned_on: today });
    const id = `returned-${rental.id}`;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Undo2 aria-hidden="true" />
                    Returned
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle>{craneName(rental.crane)} is back?</DialogTitle>
                <DialogDescription>
                    With {customerName(rental.customer)} since{' '}
                    {day(rental.starts_on)}. The last day is charged too.
                </DialogDescription>
                <form
                    className="grid gap-4"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.patch(`/dashboard/rentals/${rental.id}/return`, {
                            preserveScroll: true,
                            onSuccess: () => setOpen(false),
                        });
                    }}
                >
                    <Field
                        id={id}
                        label="Came back on"
                        error={form.errors.returned_on}
                    >
                        <Input
                            id={id}
                            type="date"
                            required
                            min={rental.starts_on}
                            max={today}
                            value={form.data.returned_on}
                            onChange={(event) =>
                                form.setData('returned_on', event.target.value)
                            }
                        />
                    </Field>
                    <Button className="w-fit" disabled={form.processing}>
                        Mark as returned
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}

/** "27 Dec 2026, due back 3 Jan 2027". */
export function Dates({ rental }: { rental: Rental }) {
    return (
        <>
            {day(rental.starts_on)}
            <div className="text-muted-foreground">
                {rental.returned_on
                    ? `to ${day(rental.returned_on)}`
                    : rental.due_on
                      ? `due back ${day(rental.due_on)}`
                      : 'no return date'}
            </div>
        </>
    );
}

/** Past and present rentals of one crane or one customer. */
export function History({
    rentals,
    by,
}: {
    rentals: Rental[];
    /** Which of the two is not already known from the page. */
    by: 'crane' | 'customer';
}) {
    const total = rentals.reduce((sum, rental) => sum + rental.total, 0);

    return (
        <Panel
            title="Rentals"
            action={
                rentals.length > 0 && (
                    <strong className="font-display text-lg font-bold tabular-nums">
                        {round(total)}
                    </strong>
                )
            }
        >
            {rentals.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                    Nothing rented out yet.
                </p>
            ) : (
                <ul className="-mx-2 grid">
                    {rentals.map((rental) => (
                        <li key={rental.id}>
                            <Link
                                href={`/dashboard/rentals/${rental.id}/edit`}
                                className="flex items-center justify-between gap-4 rounded-md px-2 py-2.5 text-sm hover:bg-muted"
                            >
                                <span className="min-w-0">
                                    <span className="block font-medium">
                                        <bdi>
                                            {by === 'crane'
                                                ? craneName(rental.crane)
                                                : customerName(rental.customer)}
                                        </bdi>
                                    </span>
                                    <span className="block text-muted-foreground">
                                        {day(rental.starts_on)}
                                        {rental.returned_on &&
                                            ` to ${day(rental.returned_on)}`}
                                        , {money(rental.rate)} a{' '}
                                        {PER[rental.period]}
                                    </span>
                                </span>
                                <span className="flex shrink-0 flex-col items-end gap-1">
                                    <span className="font-medium tabular-nums">
                                        {round(rental.total)}
                                    </span>
                                    {rental.state === 'returned' ? (
                                        <span className="text-xs text-muted-foreground">
                                            {days(rental.days)}
                                        </span>
                                    ) : (
                                        <State value={rental.state} />
                                    )}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </Panel>
    );
}
