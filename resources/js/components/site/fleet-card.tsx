import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { ButtonLink, Go, Picture } from '@/components/site/primitives';
import { fleet, fleetGroups } from '@/site/content/fleet';
import type { FleetGroup, FleetItem } from '@/site/content/fleet';
import { useLocale } from '@/site/i18n';

const pad = (value: number) => String(value).padStart(2, '0');

const GROUPS = Object.keys(fleetGroups) as FleetGroup[];

/**
 * One fleet category: its photograph with the capacity range on it, then
 * its number, name and a line about it. The card fills with charcoal on
 * hover.
 */
export function FleetCard({ item, index }: { item: FleetItem; index: number }) {
    const { href, locale } = useLocale();

    return (
        <Link href={href(`/fleet/${item.slug}`)} className="s-tcard">
            <span className="s-tcard-img">
                <Picture
                    src={`fleet/${item.image}`}
                    sizes={[800, 1600]}
                    alt=""
                    display="(min-width: 1101px) 25vw, (min-width: 641px) 33vw, 50vw"
                />
                <bdi className="s-range-chip s-num">{item.range[locale]}</bdi>
            </span>
            <Go />
            <span className="s-tcard-body">
                <bdi className="s-tnum">{pad(index + 1)}</bdi>
                <h3>{item.name[locale]}</h3>
                <p>{item.tagline[locale]}</p>
            </span>
        </Link>
    );
}

/**
 * The whole fleet as one block of cards, with tabs to narrow it to a
 * group. The last tile is a dark call to action that fills whatever is
 * left of the final row, so the block always ends square.
 */
export function FleetGrid() {
    const { t, href, locale } = useLocale();
    const [group, setGroup] = useState<FleetGroup | 'all'>('all');
    const top = useRef<HTMLDivElement>(null);

    // An address such as /fleet#transport opens the page on that group.
    useEffect(() => {
        const asked = GROUPS.find((id) => `#${id}` === window.location.hash);

        if (asked) {
            setGroup(asked);

            // After the page's own return to its top.
            const wait = window.setTimeout(
                () => top.current?.scrollIntoView(),
                120,
            );

            return () => window.clearTimeout(wait);
        }
    }, []);

    const items =
        group === 'all' ? fleet : fleet.filter((item) => item.group === group);
    const tabs: { id: FleetGroup | 'all'; label: string; count: number }[] = [
        { id: 'all', label: t.fleet.filterAll, count: fleet.length },
        ...GROUPS.map((id) => ({
            id,
            label: fleetGroups[id][locale],
            count: fleet.filter((item) => item.group === id).length,
        })),
    ];

    return (
        <>
            <div
                ref={top}
                className="s-tabs mb-6 scroll-mt-28"
                role="group"
                aria-label={t.nav.fleet}
            >
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className="s-tab"
                        aria-pressed={group === tab.id}
                        onClick={() => setGroup(tab.id)}
                    >
                        {tab.label}
                        <bdi>{tab.count}</bdi>
                    </button>
                ))}
            </div>

            <div className="s-tgrid" data-reveal>
                {items.map((item) => (
                    <FleetCard
                        key={item.slug}
                        item={item}
                        index={fleet.indexOf(item)}
                    />
                ))}
                <div
                    className="s-tcta s-on-dark"
                    data-r4={items.length % 4}
                    data-r3={items.length % 3}
                    data-r2={items.length % 2}
                >
                    <div className="max-w-md">
                        <h3 className="s-display text-[clamp(1.3rem,2.2vw,1.9rem)]">
                            {t.fleet.other.title}
                        </h3>
                        <p className="s-muted mt-2 text-[0.95rem]">
                            {t.fleet.other.body}
                        </p>
                    </div>
                    <ButtonLink href={`${href('/quote')}?equipment=not-sure`}>
                        {t.nav.quote}
                    </ButtonLink>
                </div>
            </div>
            <p className="s-muted mt-5 max-w-3xl text-[0.86rem]">
                {t.fleet.disclaimer}
            </p>
        </>
    );
}
