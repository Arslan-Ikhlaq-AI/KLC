import { usePage } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
} from 'lucide-react';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import { headingText, renderAccent } from '@/components/site/primitives';
import { askedFor, QuoteForm } from '@/components/site/quote-form';
import type { QuoteData } from '@/components/site/quote-form';
import { cn } from '@/lib/utils';
import type { Copy } from '@/site/content/copy';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

type EmirateId = keyof Copy['coverage']['emirates'];

/**
 * The picture at the top of the page: an open-plan office, people at their
 * desks, with the KLC sign on its wall. It is kept both ways round, so the sign is always on the side
 * away from the words, and as a wide picture and an upright cut of the
 * sign and the people under it for smaller screens. See
 * storage/app/contact-office.
 */
const OFFICE = '/media/img/klc-office';

/**
 * The top of the contact page, kept short: the heading and a line about
 * the desk, on charcoal that clears into a bright picture of the office,
 * people at their desks under the KLC sign on the wall.
 */
export function ContactHero() {
    const { t, locale } = useLocale();
    const c = t.contact;
    const wide = `${OFFICE}${locale === 'ar' ? '-rtl' : ''}`;
    const tall = `${OFFICE}-tall${locale === 'ar' ? '-rtl' : ''}`;

    return (
        <section className="s-ch s-on-dark">
            <div className="s-ch-bg" aria-hidden="true">
                <picture>
                    <source
                        media="(min-width: 1024px)"
                        srcSet={`${wide}-960.webp 960w, ${wide}-1920.webp 1920w`}
                        sizes="84vw"
                    />
                    <img
                        src={`${tall}-640.webp`}
                        srcSet={`${tall}-640.webp 640w, ${tall}-960.webp 960w`}
                        sizes="(min-width: 460px) 460px, 100vw"
                        alt=""
                        decoding="async"
                    />
                </picture>
            </div>

            <div className="s-wrap">
                <h1 className="s-display s-ch-title">
                    {c.lines.map((line, index) => (
                        <span key={line} className="s-ch-line">
                            <span style={{ '--rise': index } as CSSProperties}>
                                {renderAccent(line)}
                            </span>
                        </span>
                    ))}
                </h1>
                <span className="s-ch-rule" aria-hidden="true" />
                <p
                    className="s-ch-intro s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    {c.intro}
                </p>
                {/* On small screens the picture shows in this band. */}
                <span className="s-ch-band" aria-hidden="true" />
            </div>
        </section>
    );
}

/**
 * The ways to reach KLC, rigged as a lift: one yellow spreader beam on a
 * two-leg bridle, with a card slung under it for each way. The rig is lowered over
 * the foot of the picture as the page opens, and each card is taken up a
 * little when it is pointed at. On small screens the cards simply stack.
 */
export function ContactWays() {
    const { t } = useLocale();
    const { company } = usePage().props;
    const w = t.contact.ways;

    const ways = [
        {
            id: 'call',
            icon: Phone,
            ...w.call,
            value: company.phone,
            href: `tel:${company.phone.replace(/\s+/g, '')}`,
            outside: false,
        },
        ...(company.whatsapp
            ? [
                  {
                      id: 'whatsapp',
                      icon: MessageCircle,
                      ...w.whatsapp,
                      // Kept as bare digits for the link; spaced out to read.
                      value: `+${company.whatsapp.replace(/^(971)(\d{2})(\d{3})(\d{4})$/, '$1 $2 $3 $4')}`,
                      href: `https://wa.me/${company.whatsapp}`,
                      outside: true,
                  },
              ]
            : []),
        {
            id: 'email',
            icon: Mail,
            ...w.email,
            value: company.email,
            href: `mailto:${company.email}`,
            outside: false,
        },
        {
            id: 'office',
            icon: MapPin,
            ...w.office,
            value: company.address,
            href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(company.address)}`,
            outside: true,
        },
    ];

    return (
        <section className="s-ways" aria-labelledby="ways-title">
            <div className="s-wrap">
                <h2 id="ways-title" className="sr-only">
                    {w.label}
                </h2>

                <div
                    className="s-rig"
                    style={{ '--n': ways.length } as CSSProperties}
                >
                    <div className="s-rig-top" aria-hidden="true">
                        <span className="s-rig-rope" />
                        <span className="s-rig-leg" />
                        <span className="s-rig-leg" />
                        <span className="s-rig-link" />
                        <span className="s-rig-beam">
                            <b>KLC</b>
                        </span>
                    </div>

                    <ul className="s-rig-loads">
                        {ways.map((way, index) => (
                            <li
                                key={way.id}
                                style={{ '--i': index } as CSSProperties}
                            >
                                <span
                                    className="s-rig-sling"
                                    aria-hidden="true"
                                />
                                <span
                                    className="s-rig-sling"
                                    aria-hidden="true"
                                />
                                <a
                                    href={way.href}
                                    className={cn(
                                        's-way',
                                        way.id === 'email' && 'is-mail',
                                        way.id === 'office' && 'is-long',
                                    )}
                                    target={way.outside ? '_blank' : undefined}
                                    rel={way.outside ? 'noreferrer' : undefined}
                                >
                                    <span className="s-way-icon">
                                        <way.icon aria-hidden="true" />
                                    </span>
                                    <span
                                        className="s-way-go"
                                        aria-hidden="true"
                                    >
                                        <ArrowUpRight className="s-flip" />
                                    </span>
                                    <span className="s-way-label">
                                        {way.label}
                                    </span>
                                    <span className="s-way-value">
                                        <bdi>{way.value}</bdi>
                                    </span>
                                    <span className="s-way-note">
                                        {way.note}
                                    </span>
                                    <span className="s-way-foot">
                                        {way.action}
                                        <ArrowRight
                                            className="s-flip"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}

/**
 * The quote block, moved here from the home page. Beside the short form a
 * pane keeps count of the brief as it is typed: a gauge in five cells
 * fills, and each detail has a line that is ticked off and shows what was
 * entered. The line for the field being typed in is picked out.
 * The block waits until it is on screen, then its parts come in in turn.
 */
export function QuoteBrief() {
    const { t, locale } = useLocale();
    const { quoteReference } = usePage().props;
    const [data, setData] = useState<QuoteData>();
    // The field of the form that is being typed in, by its id.
    const [active, setActive] = useState<string>();
    const [ref, arrival] = useArrival<HTMLDivElement>();
    const q = t.quote;

    const phone = data?.phone.trim() ?? '';
    const email = data?.email.trim() ?? '';
    // The first machine by name, and how many more there are.
    const machines = data ? askedFor(data.equipment, locale, q) : [];
    const machine =
        machines.length > 1
            ? `${machines[0]} +${machines.length - 1}`
            : machines[0];
    const emirate =
        data && data.emirate in t.coverage.emirates
            ? t.coverage.emirates[data.emirate as EmirateId]
            : '';

    // A line is ticked once what is in it could be sent.
    const rows = [
        {
            id: 'name',
            label: q.fields.name,
            value: data?.name.trim() ?? '',
            done: Boolean(data?.name.trim()),
        },
        {
            id: 'phone',
            label: q.fields.phone,
            value: phone,
            done: phone.replace(/\D/g, '').length >= 6,
        },
        {
            id: 'email',
            label: q.fields.email,
            value: email,
            done: /^\S+@\S+\.\S+$/.test(email),
        },
        {
            id: 'emirate',
            label: q.fields.emirate,
            value: emirate,
            done: Boolean(emirate),
        },
        {
            id: 'equipment',
            label: q.fields.equipment,
            value: machine ?? '',
            done: Boolean(machine),
        },
    ];
    const done = rows.filter((row) => row.done).length;

    return (
        <section id="quote" className="s-mist s-brief-band">
            <div className="s-wrap">
                <div
                    ref={ref}
                    className={cn(
                        's-contact s-brief',
                        arrival && `is-${arrival}`,
                        done === rows.length && 'is-ready',
                    )}
                    style={{ '--p': done / rows.length } as CSSProperties}
                >
                    <div className="s-contact-copy s-on-dark">
                        <div className="flex h-full flex-col">
                            <p className="s-eyebrow">{t.cta.label}</p>
                            <h2 className="s-display s-h2 mt-4">
                                {headingText(t.cta.lines)}
                            </h2>
                            <p className="s-lead mt-5 max-w-[44ch]">
                                {t.cta.body}
                            </p>

                            {!quoteReference && (
                                <div className="s-brief-list">
                                    <p className="s-brief-head">
                                        {t.contact.brief}
                                        <bdi className="s-num">
                                            <span key={done}>{done}</span>
                                            <i>/{rows.length}</i>
                                        </bdi>
                                    </p>
                                    <span
                                        className="s-gauge"
                                        aria-hidden="true"
                                    >
                                        <span className="s-gauge-fill" />
                                        <span className="s-gauge-tip" />
                                    </span>
                                    <ul>
                                        {rows.map((row, index) => (
                                            <li
                                                key={row.id}
                                                className={cn(
                                                    row.done && 'is-on',
                                                    row.id === active &&
                                                        'is-now',
                                                )}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        document
                                                            .getElementById(
                                                                row.id,
                                                            )
                                                            ?.focus()
                                                    }
                                                >
                                                    <span
                                                        className="s-brief-tick"
                                                        aria-hidden="true"
                                                    >
                                                        <b>{index + 1}</b>
                                                        <svg viewBox="0 0 24 24">
                                                            <path
                                                                d="M6 12.6l4.2 4.2L18 8"
                                                                pathLength="1"
                                                            />
                                                        </svg>
                                                    </span>
                                                    <span className="s-brief-name">
                                                        {row.label}
                                                    </span>
                                                    <i
                                                        className="s-brief-dots"
                                                        aria-hidden="true"
                                                    />
                                                    <bdi className="s-brief-value">
                                                        {row.value}
                                                    </bdi>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    </div>

                    <div
                        className="s-form-box"
                        onFocus={(event) =>
                            setActive(
                                event.target.closest('#equipment')
                                    ? 'equipment'
                                    : event.target.id,
                            )
                        }
                        onBlur={() => setActive(undefined)}
                    >
                        <QuoteForm compact onData={setData} />
                    </div>
                </div>
            </div>
        </section>
    );
}
