import { Link, useForm, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Lock,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
} from 'lucide-react';
import { useEffect } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
    ButtonArrow,
    ButtonLink,
    headingText,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { recallDetails, rememberDetails, useAllowed } from '@/site/consent';
import type { Copy } from '@/site/content/copy';
import { fleet } from '@/site/content/fleet';
import { useLocale } from '@/site/i18n';

type EmirateId = keyof Copy['coverage']['emirates'];
type DurationId = keyof Copy['quote']['durations'];

/** What the quote form can be opened with already filled in. */
export type QuotePrefill = {
    equipment?: string | null;
    load?: number | null;
    emirate?: string | null;
    duration?: string | null;
    /** Words to open the message with, such as the crane size chosen. */
    note?: string | null;
};

/** The form as it opens: empty, but for what it was opened with. */
const blank = (prefill: QuotePrefill) => ({
    customer_type: 'new',
    name: '',
    company: '',
    phone: '',
    email: '',
    equipment: prefill.equipment ?? '',
    duration: prefill.duration ?? 'monthly',
    start_date: '',
    emirate: prefill.emirate ?? '',
    site_location: '',
    load_tonnes: prefill.load ? String(prefill.load) : '',
    with_operator: true,
    message: prefill.note ?? '',
    website: '',
});

/** Everything the quote form holds, as typed so far. */
export type QuoteData = ReturnType<typeof blank>;

function Field({
    id,
    label,
    error,
    optional,
    hint,
    className,
    children,
}: {
    id: string;
    label: string;
    error?: string;
    optional?: string;
    hint?: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <div className={cn('s-field', className)}>
            <label htmlFor={id} className="s-field-label">
                {label}
                {optional && <i>({optional})</i>}
            </label>
            {children}
            {hint && !error && <p className="s-field-hint">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="s-field-err">
                    {error}
                </p>
            )}
        </div>
    );
}

/**
 * The quote form. The short version asks only for what the rentals desk
 * needs to call back; the full version adds dates, hire term and site
 * details. Both post to the same address, and both show the reference
 * number in place of the form once the request is in.
 */
export function QuoteForm({
    compact = false,
    prefill = {},
    onData,
}: {
    compact?: boolean;
    prefill?: QuotePrefill;
    /** Told what the form holds, each time the visitor changes it. */
    onData?: (data: QuoteData) => void;
}) {
    const { t, href, locale } = useLocale();
    const { quoteReference } = usePage().props;
    const remembers = useAllowed('preferences');
    const q = t.quote;

    const form = useForm(blank(prefill));
    const { data, setData } = form;

    // Someone who lets the site remember them finds their details filled
    // in. Anything they have already typed is left alone.
    useEffect(() => {
        const known = remembers ? recallDetails() : null;

        if (known) {
            setData((now) => ({
                ...now,
                name: now.name || known.name,
                company: now.company || known.company,
                phone: now.phone || known.phone,
                email: now.email || known.email,
            }));
        }
    }, [remembers, setData]);

    useEffect(() => {
        onData?.(data);
    }, [data, onData]);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(href('/quote'), {
            preserveScroll: compact,
            onSuccess: () => {
                if (remembers) {
                    rememberDetails(data);
                }

                form.reset();
            },
        });
    };

    const invalid = (key: keyof typeof form.data) => ({
        'aria-invalid': form.errors[key] ? true : undefined,
        'aria-describedby': form.errors[key] ? `${key}-error` : undefined,
    });

    const text = (
        key:
            | 'name'
            | 'company'
            | 'phone'
            | 'email'
            | 'site_location'
            | 'load_tonnes'
            | 'start_date',
    ) => ({
        id: key,
        className: 's-input',
        value: form.data[key],
        onChange: (event: { target: { value: string } }) =>
            form.setData(key, event.target.value),
        ...invalid(key),
    });

    if (quoteReference) {
        return (
            <div
                className="flex h-full flex-col items-start justify-center"
                role="status"
            >
                <span
                    className="s-rise grid size-14 place-items-center rounded-full bg-brand text-ink"
                    aria-hidden="true"
                >
                    <Check className="size-6" />
                </span>
                <h3 className="s-display s-h3 s-rise mt-6">{q.successTitle}</h3>
                <p className="s-lead s-muted s-rise mt-3 max-w-[40ch]">
                    {q.successBody}
                </p>
                <p className="s-rise mt-7 w-full max-w-sm rounded-2xl bg-mist px-6 py-5">
                    <span className="s-eyebrow s-eyebrow-bare">
                        {q.reference}
                    </span>
                    <bdi className="s-num mt-2 block text-[1.9rem] leading-tight text-ink">
                        {quoteReference}
                    </bdi>
                </p>
                <div className="s-rise mt-7 flex flex-wrap gap-3">
                    <ButtonLink href={href('/fleet')} variant="dark">
                        {t.hero.secondary}
                    </ButtonLink>
                    <Link href={href('/quote')} className="s-btn s-btn-outline">
                        {q.another}
                    </Link>
                </div>
            </div>
        );
    }

    const today = new Date().toISOString().slice(0, 10);

    const equipment = (
        <Field
            id="equipment"
            label={q.fields.equipment}
            error={form.errors.equipment}
            className={compact ? undefined : 'sm:col-span-2'}
        >
            <select
                id="equipment"
                className="s-input"
                required
                value={form.data.equipment}
                onChange={(event) =>
                    form.setData('equipment', event.target.value)
                }
                {...invalid('equipment')}
            >
                <option value="" disabled>
                    {q.fields.choose}
                </option>
                {fleet.map((item) => (
                    <option key={item.slug} value={item.slug}>
                        {item.name[locale]}
                    </option>
                ))}
                <option value="not-sure">{q.fields.notSure}</option>
            </select>
        </Field>
    );

    const emirate = (
        <Field
            id="emirate"
            label={q.fields.emirate}
            error={form.errors.emirate}
        >
            <select
                id="emirate"
                className="s-input"
                required
                value={form.data.emirate}
                onChange={(event) =>
                    form.setData('emirate', event.target.value)
                }
                {...invalid('emirate')}
            >
                <option value="" disabled>
                    {q.fields.choose}
                </option>
                {(Object.keys(t.coverage.emirates) as EmirateId[]).map((id) => (
                    <option key={id} value={id}>
                        {t.coverage.emirates[id]}
                    </option>
                ))}
            </select>
        </Field>
    );

    const message = (
        <Field
            id="message"
            label={q.fields.message}
            optional={q.fields.optional}
            error={form.errors.message}
            className="sm:col-span-2"
        >
            <textarea
                id="message"
                rows={compact ? 3 : 4}
                className="s-input"
                value={form.data.message}
                onChange={(event) =>
                    form.setData('message', event.target.value)
                }
                {...invalid('message')}
            />
        </Field>
    );

    return (
        <form onSubmit={submit} noValidate>
            <h3 className="s-display s-h3">
                {compact ? t.cta.button : q.sections.you}
            </h3>

            <div className="mt-7 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                {!compact && (
                    <div className="s-field sm:col-span-2">
                        <span className="s-field-label">
                            {q.fields.customerType}
                        </span>
                        <div className="s-choice">
                            {[
                                { value: 'new', label: q.fields.newCustomer },
                                {
                                    value: 'existing',
                                    label: q.fields.existingCustomer,
                                },
                            ].map((option) => (
                                <label key={option.value}>
                                    <input
                                        type="radio"
                                        name="customer_type"
                                        value={option.value}
                                        checked={
                                            form.data.customer_type ===
                                            option.value
                                        }
                                        onChange={() =>
                                            form.setData(
                                                'customer_type',
                                                option.value,
                                            )
                                        }
                                        className="sr-only"
                                    />
                                    {option.label}
                                </label>
                            ))}
                        </div>
                    </div>
                )}

                <Field
                    id="name"
                    label={q.fields.name}
                    error={form.errors.name}
                    className={compact ? 'sm:col-span-2' : undefined}
                >
                    <input {...text('name')} autoComplete="name" required />
                </Field>
                {!compact && (
                    <Field
                        id="company"
                        label={q.fields.company}
                        optional={q.fields.optional}
                        error={form.errors.company}
                    >
                        <input
                            {...text('company')}
                            autoComplete="organization"
                        />
                    </Field>
                )}
                <Field
                    id="phone"
                    label={q.fields.phone}
                    error={form.errors.phone}
                >
                    <input
                        {...text('phone')}
                        type="tel"
                        dir="ltr"
                        className="s-input rtl:text-end"
                        autoComplete="tel"
                        placeholder="+971 50 000 0000"
                        required
                    />
                </Field>
                <Field
                    id="email"
                    label={q.fields.email}
                    error={form.errors.email}
                >
                    <input
                        {...text('email')}
                        type="email"
                        dir="ltr"
                        className="s-input rtl:text-end"
                        autoComplete="email"
                        required
                    />
                </Field>

                {compact && (
                    <>
                        {equipment}
                        {emirate}
                        {message}
                    </>
                )}
            </div>

            {!compact && (
                <>
                    <h3 className="s-display s-h3 mt-12 border-t border-line pt-10">
                        {q.sections.job}
                    </h3>
                    <div className="mt-7 grid gap-x-5 gap-y-5 sm:grid-cols-2">
                        {equipment}

                        <Field
                            id="duration"
                            label={q.fields.duration}
                            error={form.errors.duration}
                        >
                            <select
                                id="duration"
                                className="s-input"
                                value={form.data.duration}
                                onChange={(event) =>
                                    form.setData('duration', event.target.value)
                                }
                                {...invalid('duration')}
                            >
                                {(Object.keys(q.durations) as DurationId[]).map(
                                    (id) => (
                                        <option key={id} value={id}>
                                            {q.durations[id]}
                                        </option>
                                    ),
                                )}
                            </select>
                        </Field>
                        <Field
                            id="start_date"
                            label={q.fields.startDate}
                            optional={q.fields.optional}
                            error={form.errors.start_date}
                        >
                            <input
                                {...text('start_date')}
                                type="date"
                                min={today}
                            />
                        </Field>

                        {emirate}
                        <Field
                            id="load_tonnes"
                            label={q.fields.load}
                            optional={q.fields.optional}
                            error={form.errors.load_tonnes}
                        >
                            <input
                                {...text('load_tonnes')}
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="0.5"
                            />
                        </Field>

                        <Field
                            id="site_location"
                            label={q.fields.siteLocation}
                            optional={q.fields.optional}
                            hint={q.fields.siteLocationHint}
                            error={form.errors.site_location}
                            className="sm:col-span-2"
                        >
                            <input {...text('site_location')} />
                        </Field>

                        {message}

                        <label className="flex cursor-pointer items-center gap-3 sm:col-span-2">
                            <input
                                type="checkbox"
                                className="size-5 accent-coal"
                                checked={form.data.with_operator}
                                onChange={(event) =>
                                    form.setData(
                                        'with_operator',
                                        event.target.checked,
                                    )
                                }
                            />
                            <span className="font-medium text-ink">
                                {q.fields.withOperator}
                            </span>
                        </label>
                    </div>
                </>
            )}

            {/* Honeypot: hidden from people, tempting to bots. */}
            <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                    id="website"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.data.website}
                    onChange={(event) =>
                        form.setData('website', event.target.value)
                    }
                />
            </div>

            <button
                type="submit"
                className="s-btn s-btn-primary s-btn-lg mt-7 w-full"
                disabled={form.processing}
            >
                {form.processing ? q.sending : q.submit}
                <ButtonArrow />
            </button>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <p className="s-field-hint flex items-center gap-2">
                    <Lock
                        className="size-3.5 shrink-0 text-brand-deep"
                        aria-hidden="true"
                    />
                    {q.privacy}
                </p>
                {compact && (
                    <Link
                        href={href('/quote')}
                        className="s-arrow-link text-[0.9rem]"
                    >
                        {t.cta.more}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                )}
            </div>
        </form>
    );
}

/**
 * The contact card: every way to reach KLC on a dark panel, and the quote
 * form beside it on white.
 */
export function ContactCard({
    eyebrow,
    lines,
    body,
    compact = false,
    prefill,
}: {
    eyebrow: string;
    lines: string[];
    body: string;
    compact?: boolean;
    prefill?: QuotePrefill;
}) {
    const { t } = useLocale();
    const { company } = usePage().props;

    const contacts = [
        {
            icon: Phone,
            label: t.cta.telephone,
            value: company.phone,
            href: `tel:${company.phone.replace(/\s+/g, '')}`,
        },
        ...(company.whatsapp
            ? [
                  {
                      icon: MessageCircle,
                      label: t.common.whatsapp,
                      value: t.cta.desk,
                      href: `https://wa.me/${company.whatsapp}`,
                  },
              ]
            : []),
        {
            icon: Mail,
            label: t.common.email,
            value: company.email,
            href: `mailto:${company.email}`,
        },
    ];

    return (
        <div className="s-contact" data-reveal>
            <div className="s-contact-copy s-on-dark">
                {/* Beside the long form the panel's words stay in view. */}
                <div
                    className={cn(
                        'flex flex-col',
                        compact
                            ? 'h-full'
                            : 'lg:sticky lg:top-[calc(var(--header-h)+2.5rem)]',
                    )}
                >
                    <p className="s-eyebrow">{eyebrow}</p>
                    <h2 className="s-display s-h2 mt-4">
                        {headingText(lines)}
                    </h2>
                    <p className="s-lead mt-5 max-w-[44ch]">{body}</p>

                    <ul
                        className={cn(
                            's-contact-info',
                            compact && 'lg:mt-auto lg:pt-10',
                        )}
                    >
                        {contacts.map((contact) => (
                            <li key={contact.label}>
                                <a
                                    href={contact.href}
                                    target={
                                        contact.href.startsWith('https')
                                            ? '_blank'
                                            : undefined
                                    }
                                    rel="noreferrer"
                                >
                                    <span className="s-ci-icon">
                                        <contact.icon aria-hidden="true" />
                                    </span>
                                    <span>
                                        <span className="s-ci-label">
                                            {contact.label}
                                        </span>
                                        <bdi className="s-ci-value">
                                            {contact.value}
                                        </bdi>
                                    </span>
                                </a>
                            </li>
                        ))}
                        <li>
                            <div>
                                <span className="s-ci-icon">
                                    <MapPin aria-hidden="true" />
                                </span>
                                <span>
                                    <span className="s-ci-label">
                                        {t.cta.office}
                                    </span>
                                    <span className="mt-0.5 block text-[0.98rem] text-white/85">
                                        {company.address}
                                    </span>
                                </span>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="s-form-box">
                <QuoteForm compact={compact} prefill={prefill} />
            </div>
        </div>
    );
}
