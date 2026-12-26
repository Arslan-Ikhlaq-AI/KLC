import { useCallback, useRef, useState } from 'react';
import { Contact, Faq } from '@/components/site/sections/bottom';
import {
    HireCover,
    HireRun,
    LeaseHero,
    TermPlanner,
    TermSheet,
} from '@/components/site/sections/leasing';
import { SiteHead } from '@/components/site/site-head';
import { DEFAULT_STOP, STOPS, TERM_START } from '@/site/content/leasing';
import type { TermId } from '@/site/content/leasing';
import { useLocale } from '@/site/i18n';

/**
 * The leasing page: the heading that rolls through the four ways to hire,
 * the planner whose scale is dragged to a length of hire, the terms side
 * by side, who brings what, how a hire runs from the order to the invoice,
 * the questions about terms, and the short quote form.
 *
 * The length of hire chosen is kept here, because the planner and the
 * term sheet both show it and the top of the page can set it.
 */
export default function Leasing() {
    const { t } = useLocale();
    const l = t.leasing;
    const [stop, setStop] = useState(DEFAULT_STOP);
    // Once the visitor has chosen, the planner stops moving by itself.
    const chosen = useRef(false);

    const pick = useCallback((next: number) => {
        chosen.current = true;
        setStop(next);
    }, []);

    // A term chosen by name: the scale goes to that term's usual length,
    // unless it is already somewhere within the term.
    const pickTerm = useCallback((term: TermId) => {
        chosen.current = true;
        setStop((now) => (STOPS[now] === term ? now : TERM_START[term]));
    }, []);

    const show = useCallback((next: number) => {
        if (chosen.current) {
            return false;
        }

        setStop(next);

        return true;
    }, []);

    return (
        <div>
            <SiteHead title={t.meta.leasing} description={l.description} />
            <LeaseHero
                onTerm={(term) => {
                    pickTerm(term);
                    document.getElementById('planner')?.scrollIntoView();
                }}
            />
            <TermPlanner
                stop={stop}
                onPick={pick}
                onTerm={pickTerm}
                show={show}
            />
            <TermSheet term={STOPS[stop]} onTerm={pickTerm} />
            <HireCover />
            <HireRun />
            <Faq label={l.faq.label} lines={l.faq.lines} items={l.faq.items} />
            <Contact lines={l.cta.lines} body={l.cta.body} />
        </div>
    );
}
