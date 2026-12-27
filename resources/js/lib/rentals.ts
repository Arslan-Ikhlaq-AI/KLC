/** What the crane, customer and rental pages share. */

export type Period = 'daily' | 'weekly' | 'monthly';

export type Crane = {
    id: number;
    name: string;
    /** The kind of machine, by its slug on the site. */
    category: string;
    number: string | null;
    tonnes: number | null;
    daily_rate: number | null;
    weekly_rate: number | null;
    monthly_rate: number | null;
    condition: string;
    notes: string | null;
};

export type Customer = {
    id: number;
    name: string;
    company: string | null;
    phone: string | null;
    email: string | null;
    notes: string | null;
};

export type Rental = {
    id: number;
    crane_id: number;
    customer_id: number;
    rate: number;
    period: Period;
    starts_on: string;
    due_on: string | null;
    returned_on: string | null;
    site: string | null;
    notes: string | null;
    state: string;
    /** Days out, and what they come to, up to today. */
    days: number;
    total: number;
    /** What it comes to by the day it is due back. */
    planned: number | null;
    quote_request?: { id: number; reference: string } | null;
    crane: Crane;
    customer: Customer;
};

export const PER: Record<Period, string> = {
    daily: 'day',
    weekly: 'week',
    monthly: 'month',
};

/** The price period that suits what a visitor asked for on the form. */
export const periodOf = (duration: string): Period =>
    duration === 'daily' || duration === 'weekly' ? duration : 'monthly';

/** "AED 12,300", with fils only when there are some. */
export const money = (amount: number): string =>
    `AED ${amount.toLocaleString('en', {
        minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
        maximumFractionDigits: 2,
    })}`;

/** "AED 12,300", to the nearest dirham, for totals. */
export const round = (amount: number): string => money(Math.round(amount));

/** "2026-12-27" as "27 Dec 2026". */
export const day = (date: string): string =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
    });

/** "2026-12-01" as "December 2026", or "Dec" when short. */
export const month = (date: string, short = false): string =>
    new Date(`${date}T12:00:00Z`).toLocaleDateString(
        'en-GB',
        short
            ? { month: 'short', timeZone: 'UTC' }
            : { month: 'long', year: 'numeric', timeZone: 'UTC' },
    );

export const days = (count: number): string =>
    `${count} ${count === 1 ? 'day' : 'days'}`;

export const craneName = (crane: Pick<Crane, 'name' | 'number'>): string =>
    crane.number ? `${crane.name} (${crane.number})` : crane.name;

export const customerName = (
    customer: Pick<Customer, 'name' | 'company'>,
): string => customer.company || customer.name;
