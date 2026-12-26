import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { ButtonLink, Go, Picture } from '@/components/site/primitives';
import { ContactCard } from '@/components/site/quote-form';
import { PageHero } from '@/components/site/sections/bottom';
import { SiteHead } from '@/components/site/site-head';
import { findFleetItem, fleet, fleetGroups } from '@/site/content/fleet';
import { useLocale } from '@/site/i18n';

const pad = (value: number) => String(value).padStart(2, '0');

export default function FleetShow({ category }: { category: string }) {
    const { t, href, locale } = useLocale();
    const item = findFleetItem(category) ?? fleet[0];
    const position = fleet.indexOf(item);
    const next = fleet[(position + 1) % fleet.length];

    return (
        <div key={item.slug}>
            <SiteHead
                title={item.name[locale]}
                description={item.body[locale]}
            />

            <PageHero
                image={`fleet/${item.image}`}
                crumbs={[
                    { label: t.nav.fleet, href: href('/fleet') },
                    { label: item.name[locale] },
                ]}
                eyebrow={fleetGroups[item.group][locale]}
                lines={[item.name[locale]]}
                intro={item.tagline[locale]}
            >
                <ButtonLink href={`${href('/quote')}?equipment=${item.slug}`}>
                    {t.fleet.request}
                </ButtonLink>
                <span className="s-pill h-[3.1rem] px-5 text-[0.8rem]">
                    <span className="s-dot" aria-hidden="true" />
                    {t.common.indicative}
                    <bdi className="s-num text-[1.05rem] tracking-normal text-brand normal-case">
                        {item.range[locale]}
                    </bdi>
                </span>
            </PageHero>

            <section className="s-pad">
                <div className="s-wrap">
                    <div className="grid items-start gap-x-[clamp(32px,5vw,88px)] gap-y-12 lg:grid-cols-[1.1fr_1fr]">
                        <div data-reveal>
                            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
                                <Picture
                                    src={`fleet/${item.image}`}
                                    sizes={[800, 1600]}
                                    alt={item.name[locale]}
                                    className="size-full object-cover"
                                    display="(min-width: 1024px) 50vw, 100vw"
                                    eager
                                />
                                <bdi className="s-pill absolute start-4 top-4">
                                    {pad(position + 1)} / {pad(fleet.length)}
                                </bdi>
                            </div>
                            <p className="s-lead mt-8">{item.body[locale]}</p>
                        </div>

                        <div className="grid gap-6" data-reveal>
                            <div className="s-card p-6 sm:p-8">
                                <h2 className="s-eyebrow">{t.fleet.glance}</h2>
                                <dl className="mt-4">
                                    {item.specs[locale].map(
                                        ([label, value]) => (
                                            <div
                                                key={label}
                                                className="grid grid-cols-[0.9fr_1.1fr] items-baseline gap-4 border-t border-line py-3.5"
                                            >
                                                <dt className="s-muted text-[0.92rem]">
                                                    {label}
                                                </dt>
                                                <dd className="font-display text-[1.12rem] leading-snug font-bold text-ink">
                                                    <bdi>{value}</bdi>
                                                </dd>
                                            </div>
                                        ),
                                    )}
                                </dl>
                            </div>

                            <div className="s-card p-6 sm:p-8">
                                <h2 className="s-eyebrow">{t.fleet.uses}</h2>
                                <ul className="mt-4">
                                    {item.uses[locale].map((use) => (
                                        <li
                                            key={use}
                                            className="flex gap-3.5 border-t border-line py-3.5 text-ink"
                                        >
                                            <span
                                                className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand text-ink"
                                                aria-hidden="true"
                                            >
                                                <Check className="size-3.5" />
                                            </span>
                                            {use}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <p className="s-muted text-[0.86rem]">
                                {t.fleet.disclaimer}
                            </p>
                        </div>
                    </div>

                    <Link
                        href={href(`/fleet/${next.slug}`)}
                        className="s-tile mt-[clamp(3rem,6vw,5rem)] !h-[clamp(11rem,20vw,16rem)]"
                        data-reveal
                    >
                        <Picture
                            src={`fleet/${next.image}`}
                            sizes={[800, 1600]}
                            display="100vw"
                        />
                        <Go />
                        <span className="s-tile-text">
                            <small>{t.fleet.next}</small>
                            <b className="!text-[clamp(1.6rem,3.4vw,2.8rem)]">
                                {next.name[locale]}
                            </b>
                        </span>
                    </Link>
                </div>
            </section>

            <section id="contact" className="s-mist s-pad">
                <div className="s-wrap">
                    <ContactCard
                        eyebrow={t.cta.label}
                        lines={t.cta.lines}
                        body={t.cta.body}
                        compact
                        prefill={{ equipment: item.slug }}
                    />
                </div>
            </section>
        </div>
    );
}
