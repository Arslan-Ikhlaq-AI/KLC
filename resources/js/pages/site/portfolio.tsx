import { Contact, Sectors } from '@/components/site/sections/bottom';
import {
    PortfolioHero,
    PortfolioWork,
} from '@/components/site/sections/portfolio';
import { SiteHead } from '@/components/site/site-head';
import { useLocale } from '@/site/i18n';

/**
 * The portfolio page: a KLC crane at work cut on the slant at the top,
 * the jobs two abreast under a row of sectors that narrows them down,
 * who KLC lifts for (the home page's six sectors as photographs), and
 * the short quote form.
 */
export default function Portfolio() {
    const { t } = useLocale();
    const p = t.portfolio;

    return (
        <div>
            <SiteHead title={t.meta.portfolio} description={p.description} />
            <PortfolioHero />
            <PortfolioWork />
            <Sectors />
            <Contact lines={p.cta.lines} body={p.cta.body} />
        </div>
    );
}
