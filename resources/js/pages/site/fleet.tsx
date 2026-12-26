import { FleetGrid } from '@/components/site/fleet-card';
import { ButtonLink } from '@/components/site/primitives';
import { Contact, PageHero } from '@/components/site/sections/bottom';
import { SiteHead } from '@/components/site/site-head';
import { useLocale } from '@/site/i18n';

export default function Fleet() {
    const { t, href } = useLocale();

    return (
        <div>
            <SiteHead title={t.meta.fleet} description={t.fleet.pageIntro} />
            <PageHero
                image="img/dubai-skyline"
                crumbs={[{ label: t.nav.fleet }]}
                eyebrow={t.fleet.label}
                lines={t.fleet.pageLines}
                intro={t.fleet.pageIntro}
            >
                <ButtonLink href={href('/quote')}>{t.nav.quote}</ButtonLink>
                <ButtonLink
                    href={href('/#estimator')}
                    variant="glass"
                    arrow={false}
                >
                    {t.estimator.label}
                </ButtonLink>
            </PageHero>

            <section className="s-mist s-pad">
                <div className="s-wrap">
                    <FleetGrid />
                </div>
            </section>

            <Contact />
        </div>
    );
}
