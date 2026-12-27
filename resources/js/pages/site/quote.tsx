import { usePage } from '@inertiajs/react';
import { ContactCard } from '@/components/site/quote-form';
import { QuoteHero } from '@/components/site/sections/quote';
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
    /** The machines asked for in the address, by slug. */
    equipment: string[];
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
            <QuoteHero
                lines={quoteReference ? [q.successTitle] : q.lines}
                intro={quoteReference ? undefined : q.intro}
            />

            <section id="contact" className="s-mist s-quote-band">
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
