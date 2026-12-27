import { Contact } from '@/components/site/sections/bottom';
import {
    PortfolioClients,
    PortfolioHero,
    PortfolioIndustries,
    PortfolioMachines,
} from '@/components/site/sections/portfolio';
import { SiteHead } from '@/components/site/site-head';
import { useLocale } from '@/site/i18n';

/**
 * The portfolio page: a KLC crane at work cut on the slant at the top,
 * the companies that rent from KLC, the industries they work in, the
 * machines that go to those sites, and the short quote form.
 */
export default function Portfolio() {
    const { t } = useLocale();
    const p = t.portfolio;

    return (
        <div>
            <SiteHead title={t.meta.portfolio} description={p.description} />
            <PortfolioHero />
            <PortfolioClients />
            <PortfolioIndustries />
            <PortfolioMachines />
            <Contact lines={p.cta.lines} body={p.cta.body} />
        </div>
    );
}
