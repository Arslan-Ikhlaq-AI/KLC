import { MapPin } from 'lucide-react';
import { useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useScrollFrame } from '@/components/site/chrome';
import {
    CountUp,
    Picture,
    pictureSizes,
    renderAccent,
} from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { JOBS, PORTFOLIO_SECTORS } from '@/site/content/portfolio';
import type { Job, PortfolioSector } from '@/site/content/portfolio';
import { useLocale } from '@/site/i18n';
import { useArrival } from '@/site/use-arrival';

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * The top of the portfolio page. A KLC crane at work, seen from above, is
 * cut on the slant out of the charcoal and opens along that cut as the
 * page loads; a yellow line runs up beside it. The words stand clear of
 * it: the heading on two lines and one sentence under a slanted tick.
 *
 * Kept short and open: no breadcrumb, no button and no boxes.
 */
export function PortfolioHero() {
    const { t } = useLocale();
    const p = t.portfolio;

    return (
        <section className="s-pf-top s-on-dark">
            <div className="s-pf-shot" aria-hidden="true">
                <Picture
                    src="img/pf-top"
                    sizes={[960, 1920]}
                    display="(min-width: 900px) 60vw, 100vw"
                    eager
                />
            </div>
            <span className="s-pf-cut" aria-hidden="true" />
            <div className="s-wrap s-pf-words">
                <h1 className="s-display s-pf-title">
                    {p.hero.lines.map((line, index) => (
                        <span key={line} className="s-pf-line">
                            <span style={{ '--rise': index } as CSSProperties}>
                                {renderAccent(line)}
                            </span>
                        </span>
                    ))}
                </h1>
                <p
                    className="s-pf-intro s-rise"
                    style={{ '--rise': 3 } as CSSProperties}
                >
                    {p.hero.intro}
                </p>
            </div>
        </section>
    );
}

/**
 * One job: its picture, which is uncovered from the foot as it comes on
 * screen and then drifts a little as the page is scrolled, and under it
 * where it was, what was done, the figures and the services that went
 * with it.
 */
function JobPlate({ job, index }: { job: Job; index: number }) {
    const { t } = useLocale();
    const p = t.portfolio;
    const words = p.jobs[job.id];
    const [ref, state] = useArrival<HTMLLIElement>(0.18);
    const short = (id: string) =>
        t.services.items.find((item) => item.id === id)?.short ?? id;

    return (
        <li
            ref={ref}
            data-job
            className={cn(
                's-pf-job',
                state === 'wait' && 'is-wait',
                state === 'in' && 'is-in',
            )}
        >
            <figure className="s-pf-pic">
                <Picture
                    src={job.image}
                    sizes={
                        job.image.startsWith('img/pf-')
                            ? [960, 1920]
                            : pictureSizes(job.image)
                    }
                    display="(min-width: 900px) 46vw, 100vw"
                />
                <figcaption>
                    <bdi className="s-num">{pad(index + 1)}</bdi>
                    {p.sectors[job.sector]}
                </figcaption>
            </figure>

            <div className="s-pf-text">
                <p className="s-pf-place">
                    <MapPin aria-hidden="true" />
                    {words.place}
                </p>
                <h3 className="s-display">{words.title}</h3>
                <p className="s-pf-body">{words.body}</p>

                <dl className="s-pf-facts">
                    <div>
                        <dt>{p.facts.crane}</dt>
                        <dd>
                            <bdi className="s-num">
                                <CountUp value={job.crane} />
                            </bdi>{' '}
                            {t.estimator.tonnes}
                        </dd>
                    </div>
                    <div>
                        <dt>{p.facts.load}</dt>
                        <dd>
                            <bdi className="s-num">
                                <CountUp value={job.load} />
                            </bdi>{' '}
                            {t.estimator.tonnes}
                        </dd>
                    </div>
                    <div>
                        <dt>{p.facts[job.reach.kind]}</dt>
                        <dd>
                            <bdi className="s-num">
                                <CountUp value={job.reach.value} />
                            </bdi>{' '}
                            {t.estimator.metres}
                        </dd>
                    </div>
                    <div>
                        <dt>{p.facts.site}</dt>
                        <dd className="s-num">{words.site}</dd>
                    </div>
                </dl>

                <p className="s-pf-with">
                    <span>{p.facts.services}</span>
                    {job.services.map((id) => (
                        <b key={id}>{short(id)}</b>
                    ))}
                </p>
            </div>
        </li>
    );
}

/**
 * The jobs, two abreast with the second column set lower, under a row of
 * sectors that narrows them down.
 */
export function PortfolioWork() {
    const { t } = useLocale();
    const p = t.portfolio;
    const [sector, setSector] = useState<PortfolioSector | 'all'>('all');
    const grid = useRef<HTMLOListElement>(null);
    const jobs = JOBS.filter(
        (job) => sector === 'all' || job.sector === sector,
    );
    const count = (id: PortfolioSector) =>
        JOBS.filter((job) => job.sector === id).length;

    // Each picture drifts against its frame as it crosses the screen.
    useScrollFrame(() => {
        const el = grid.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        for (const plate of el.querySelectorAll<HTMLElement>('[data-job]')) {
            const box = plate.getBoundingClientRect();

            if (box.bottom < -200 || box.top > window.innerHeight + 200) {
                continue;
            }

            const middle = box.top + Math.min(box.height, 420) / 2;
            const drift =
                (middle - window.innerHeight / 2) / window.innerHeight;

            plate.style.setProperty(
                '--y',
                Math.min(1, Math.max(-1, drift)).toFixed(3),
            );
        }
    }, `portfolio-${sector}`);

    const tabs: { id: PortfolioSector | 'all'; label: string; n: number }[] = [
        { id: 'all', label: p.all, n: JOBS.length },
        ...PORTFOLIO_SECTORS.map((id) => ({
            id,
            label: p.sectors[id],
            n: count(id),
        })),
    ];

    return (
        <section id="work" className="s-pf s-pad">
            <div className="s-wrap">
                <div className="s-pf-filter" role="group" aria-label={p.filter}>
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            className={cn(tab.id === sector && 'is-on')}
                            aria-pressed={tab.id === sector}
                            onClick={() => setSector(tab.id)}
                        >
                            {tab.label}
                            <bdi className="s-num">{pad(tab.n)}</bdi>
                        </button>
                    ))}
                </div>

                {jobs.length > 0 ? (
                    <ol key={sector} ref={grid} className="s-pf-grid">
                        {jobs.map((job, index) => (
                            <JobPlate key={job.id} job={job} index={index} />
                        ))}
                    </ol>
                ) : (
                    <p className="s-muted">{p.empty}</p>
                )}
            </div>
        </section>
    );
}
