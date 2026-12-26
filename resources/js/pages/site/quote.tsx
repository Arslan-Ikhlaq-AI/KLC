import { usePage } from '@inertiajs/react';
import { ContactCard } from '@/components/site/quote-form';
import { PageHero } from '@/components/site/sections/bottom';
import { SiteHead } from '@/components/site/site-head';
import { cranesCopy, tonnesText } from '@/site/content/cranes';
import { useLocale } from '@/site/i18n';

export default function Quote({
    equipment,
    load,
    emirate,
    duration,
    size,
}: {
    equipment: string | null;
    load: number | null;
    emirate: string | null;
    duration: string | null;
    /** A crane size chosen on the home page, in tonnes. */
    size: number | null;
}) {
    const { t, locale } = useLocale();
    const { quoteReference } = usePage().props;
    const q = t.quote;

    return (
        <div>
            <SiteHead title={t.meta.quote} description={q.intro} />
            <PageHero
                image="img/mobile-lift"
                crumbs={[{ label: q.label }]}
                eyebrow={q.label}
                lines={quoteReference ? [q.successTitle] : q.lines}
                intro={quoteReference ? undefined : q.intro}
            />

            <section id="contact" className="s-mist s-pad">
                <div className="s-wrap">
                    <ContactCard
                        eyebrow={t.cta.desk}
                        lines={[q.aside.title]}
                        body={q.aside.body}
                        prefill={{
                            equipment,
                            load,
                            emirate,
                            duration,
                            note: size
                                ? `${cranesCopy[locale].sizes}: ${tonnesText(size, locale)} ${cranesCopy[locale].unit}`
                                : null,
                        }}
                    />
                </div>
            </section>
        </div>
    );
}
