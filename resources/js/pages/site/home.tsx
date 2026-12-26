import { Faq, Sectors } from '@/components/site/sections/bottom';
import { Coverage } from '@/components/site/sections/coverage';
import { Cranes } from '@/components/site/sections/cranes';
import { Estimator } from '@/components/site/sections/estimator';
import { Film } from '@/components/site/sections/film';
import { Hero } from '@/components/site/sections/hero';
import { HeroCrane } from '@/components/site/sections/hero-crane';
import { HeroReel } from '@/components/site/sections/hero-reel';
import { Lifts } from '@/components/site/sections/lift';
import { Process } from '@/components/site/sections/process';
import { Services } from '@/components/site/sections/services';
import { Statement } from '@/components/site/sections/statement';
import { SiteHead } from '@/components/site/site-head';
import { SHOW_SERVICES } from '@/site/content/services';
import { HOME_HERO } from '@/site/hero-mode';
import { useLocale } from '@/site/i18n';

/**
 * The home page. Light and dark sections alternate down the page: the
 * opening (a reel of cranes that plays by itself, cranes changed by the
 * scroll, or the film; see site/hero-mode.ts) and, under it, who KLC is
 * in one sentence, closed by a clear line, then how a hire runs, the
 * cranes on hire by size (KLC rents cranes only), where KLC works (the
 * map of the seven emirates), the film again as a card that opens, what
 * the cranes lift (a crane working up the classes from 50 to 1,000 t),
 * who it is for, the estimator and the questions. The six services on
 * one screen, each as a small drawing and one line, are hidden for now
 * (see SHOW_SERVICES). The hire terms have a page of their own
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
            <Cranes />
            <Coverage />
            <Film />
            <Lifts />
            <Sectors />
            {SHOW_SERVICES && <Services />}
            <Estimator />
            <Faq />
        </div>
    );
}
