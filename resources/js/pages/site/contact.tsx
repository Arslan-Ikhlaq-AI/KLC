import {
    ContactHero,
    ContactWays,
    QuoteBrief,
} from '@/components/site/sections/contact';
import { SiteHead } from '@/components/site/site-head';
import { useLocale } from '@/site/i18n';

/**
 * The contact page: the heading over a picture of Dubai with the time at
 * the rentals desk, the ways to reach KLC hung under a spreader beam, and
 * the short quote form with a list that fills in as the brief is typed.
 */
export default function Contact() {
    const { t } = useLocale();

    return (
        <div>
            <SiteHead title={t.meta.contact} description={t.contact.intro} />
            <ContactHero />
            <ContactWays />
            <QuoteBrief />
        </div>
    );
}
