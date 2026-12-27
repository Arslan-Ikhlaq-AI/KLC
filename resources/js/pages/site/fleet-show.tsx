import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { ButtonLink, Picture } from '@/components/site/primitives';
import { ContactCard } from '@/components/site/quote-form';
import { SiteHead } from '@/components/site/site-head';
import { cn } from '@/lib/utils';
import { findFleetItem, fleet, fleetGroups } from '@/site/content/fleet';
import type { FleetItem } from '@/site/content/fleet';
import { fleetDetails } from '@/site/content/fleet-details';
import { useLocale } from '@/site/i18n';

/** Photographs taller than they are wide: these get an upright frame. */
const UPRIGHT = [
    'boom-trucks',
    'crawler-cranes',
    'rough-terrain-cranes',
    'telehandlers',
    'wheel-loaders-graders',
];

/** Three other machines: the same kind of work first, then the rest. */
function others(item: FleetItem): FleetItem[] {
    const position = fleet.indexOf(item);
    const after = [...fleet.slice(position + 1), ...fleet.slice(0, position)];

    return [
        ...after.filter((other) => other.group === item.group),
        ...after.filter((other) => other.group !== item.group),
    ].slice(0, 3);
}

/**
 * One machine. Its name stands on a charcoal band with the photograph
 * beside it, hanging over the band's foot next to the main figures. Then
 * what it is and what it is for, how it works, the types, the options,
 * and, right above the form, what to tell us to get the right one.
 */
export default function FleetShow({ category }: { category: string }) {
    const { t, href, locale } = useLocale();
    const item = findFleetItem(category) ?? fleet[0];
    const details = fleetDetails(item.slug, locale);

    return (
        <div key={item.slug}>
            <SiteHead
                title={item.name[locale]}
                description={item.body[locale]}
            />

            <section
                className={cn(
                    's-fd-top',
                    UPRIGHT.includes(item.slug) && 'is-upright',
                )}
            >
                <div className="s-wrap">
                    <div className="s-fd-name s-on-dark">
                        <Link
                            href={href(`/fleet#${item.group}`)}
                            className="s-fd-group"
                        >
                            {fleetGroups[item.group][locale]}
                        </Link>
                        <h1 className="s-display">{item.name[locale]}</h1>
                        <p className="s-lead">{item.tagline[locale]}</p>
                        <ButtonLink
                            href={`${href('/quote')}?equipment=${item.slug}`}
                        >
                            {t.fleet.request}
                        </ButtonLink>
                    </div>
                    <div className="s-fd-photo">
                        <Picture
                            src={`fleet/${item.image}`}
                            sizes={[800, 1600]}
                            alt={item.name[locale]}
                            display="(min-width: 960px) 46vw, 100vw"
                            eager
                        />
                    </div>
                    <dl className="s-fd-figures">
                        {item.specs[locale].map(([label, value]) => (
                            <div key={label}>
                                <dt>{label}</dt>
                                <dd>
                                    <bdi>{value}</bdi>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="s-fd-sec">
                <div className="s-wrap s-fd-about">
                    <div>
                        <p className="s-fd-say">{item.body[locale]}</p>
                        {details && (
                            <p className="s-fd-text">{details.about}</p>
                        )}
                    </div>
                    <div>
                        <h2 className="s-fd-small">{t.fleet.uses}</h2>
                        <ul className="s-fd-uses">
                            {item.uses[locale].map((use) => (
                                <li key={use}>{use}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>

            {details && (
                <>
                    <section className="s-mist s-fd-sec">
                        <div className="s-wrap">
                            <h2 className="s-display s-fd-title">
                                {t.fleet.how}
                            </h2>
                            <ol className="s-fd-steps">
                                {details.how.map(([name, text]) => (
                                    <li key={name}>
                                        <h3>{name}</h3>
                                        <p>{text}</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    <section className="s-fd-sec">
                        <div className="s-wrap">
                            <h2 className="s-display s-fd-title">
                                {t.fleet.types}
                            </h2>
                            <div
                                className={`s-fd-types is-${details.types.length}`}
                            >
                                {details.types.map(([name, text]) => (
                                    <div key={name}>
                                        <h3>
                                            <bdi>{name}</bdi>
                                        </h3>
                                        <p>{text}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="s-fd-options">
                                <h2 className="s-display s-fd-title">
                                    {t.fleet.options}
                                </h2>
                                <dl>
                                    {details.options.map(([name, text]) => (
                                        <div key={name}>
                                            <dt>{name}</dt>
                                            <dd>{text}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                            <p className="s-fd-note">{t.fleet.disclaimer}</p>
                        </div>
                    </section>
                </>
            )}

            <section id="contact" className="s-mist s-fd-sec">
                <div className="s-wrap">
                    {details && (
                        <div className="s-fd-choose">
                            <div>
                                <h2 className="s-display s-fd-title">
                                    {t.fleet.choose}
                                </h2>
                                <p className="s-fd-text">
                                    {t.fleet.chooseIntro}
                                </p>
                            </div>
                            <ul>
                                {details.choose.map((point) => (
                                    <li key={point}>
                                        <Check aria-hidden="true" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    <ContactCard
                        eyebrow={t.cta.label}
                        lines={t.cta.lines}
                        body={t.cta.body}
                        compact
                        prefill={{ equipment: [item.slug] }}
                    />
                </div>
            </section>

            <section className="s-fd-sec">
                <div className="s-wrap">
                    <div className="s-fd-more-head">
                        <h2 className="s-display s-fd-title">
                            {t.fleet.others}
                        </h2>
                        <Link href={href('/fleet')} className="s-arrow-link">
                            {t.fleet.all}
                        </Link>
                    </div>
                    <div className="s-fd-more">
                        {others(item).map((other) => (
                            <Link
                                key={other.slug}
                                href={href(`/fleet/${other.slug}`)}
                            >
                                <span>
                                    <Picture
                                        src={`fleet/${other.image}`}
                                        sizes={[800, 1600]}
                                        display="(min-width: 700px) 32vw, 40vw"
                                    />
                                </span>
                                <b>{other.name[locale]}</b>
                                <small>{other.tagline[locale]}</small>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
