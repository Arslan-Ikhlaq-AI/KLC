import { Faq, Sectors } from '@/components/site/sections/bottom';
import { Coverage } from '@/components/site/sections/coverage';
import { Cranes } from '@/components/site/sections/cranes';
import { Estimator } from '@/components/site/sections/estimator';
import { Film } from '@/components/site/sections/film';
import { Hero } from '@/components/site/sections/hero';
import { HeroCrane } from '@/components/site/sections/hero-crane';
import { HeroReel } from '@/components/site/sections/hero-reel';
import { Lifts } from '@/components/site/sections/lift';
import { Machines } from '@/components/site/sections/machines';
import { Process } from '@/components/site/sections/process';
import { Services } from '@/components/site/sections/services';
import { Statement } from '@/components/site/sections/statement';
import { SiteHead } from '@/components/site/site-head';
import { SHOW_SERVICES } from '@/site/content/services';
import { HOME_HERO } from '@/site/hero-mode';
import { useLocale } from '@/site/i18n';

/**
 * The home page. The opening shows the range of machines one after another
 * as the page is scrolled (see site/hero-mode.ts for the other openings).
 * Under it: who KLC is in one sentence, how a hire runs, every machine on
 * hire with a list to fill and ask a price for, the mobile cranes by size,
 * where KLC works, the film as a card that opens, what the cranes lift,
 * the estimator, who it is for and the questions. The services are hidden
 * for now (see SHOW_SERVICES). The hire terms have a page of their own
 * (leasing), and the quote form is on the contact page.
 */
export default function Home() {
    const { t } = useLocale();

    return (
        <div>
            <SiteHead title={t.meta.home} />
            {HOME_HERO === 'reel' ? (
                <HeroReel />
            ) : HOME_HERO === 'crane' ? (
                <HeroCrane />
            ) : (
                <Hero />
            )}
            <Statement />
            <Process />
            <Machines />
            <Cranes />
            <Coverage />
            <Film />
            <Lifts />
            <Estimator />
            <Sectors />
            {SHOW_SERVICES && <Services />}
            <Faq />
        </div>
    );
}
