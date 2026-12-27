import { Link } from '@inertiajs/react';
import { ArrowRight, Plus, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ButtonLink, headingText } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { fleet, fleetGroups, machineNames } from '@/site/content/fleet';
import type { FleetGroup } from '@/site/content/fleet';
import { useLocale } from '@/site/i18n';
import { useRequestList } from '@/site/request-list';

const GROUPS = Object.keys(fleetGroups) as FleetGroup[];

/**
 * The machine that stands for each kind of work, in the order of the
 * columns. Made by storage/app/machines/tools/lineup.py: `width` and
 * `height` are the larger file's, and a file of half the width lies beside
 * it. `share` is how much of its column's width the machine takes, in
 * percent.
 */
const LINE: Record<
    FleetGroup,
    { file: string; width: number; height: number; share: number }
> = {
    lifting: { file: 'crane', width: 1200, height: 644, share: 108 },
    earthmoving: { file: 'excavator', width: 800, height: 555, share: 92 },
    handling: { file: 'forklift', width: 600, height: 453, share: 70 },
    transport: { file: 'tipper', width: 800, height: 561, share: 82 },
};

/**
 * Everything KLC rents out, on one screen: four columns, one for each kind
 * of work. Each has its own machine standing at the top and, under it, what
 * there is of that kind, in rows of one height so that they line up across
 * the columns. The machines drive in once, as the section comes into view.
 * A machine's name leads to its own page, and the plus beside it puts it on
 * a list. The bar under the columns holds that list and carries it to the
 * quote form, so a visitor can ask for one price for all they need.
 */
export function Machines() {
    const { t, href, locale } = useLocale();
    const { list, toggle, clear } = useRequestList();
    const m = t.machines;

    const count =
        list.length === 0
            ? m.chosen.none
            : list.length === 1
              ? m.chosen.one
              : m.chosen.many.replace('{n}', String(list.length));

    return (
        <section id="fleet" className="s-pad" aria-labelledby="machines-title">
            <div className="s-wrap">
                <header className="s-mc-head" data-reveal>
                    <div>
                        <p className="s-eyebrow">{m.label}</p>
                        <h2 id="machines-title" className="s-display s-h2">
                            {headingText(m.lines)}
                        </h2>
                    </div>
                    <p className="s-lead s-muted">{m.intro}</p>
                </header>

                <div className="s-mc-cols" data-reveal>
                    {GROUPS.map((group, i) => {
                        const items = fleet.filter(
                            (item) => item.group === group,
                        );

                        const { file, width, height, share } = LINE[group];
                        const src = (w: number) =>
                            `/media/machines/${file}-${w}.webp`;

                        return (
                            <div key={group} className="s-mc-col">
                                <div
                                    className={`s-mc-view is-${file}`}
                                    style={
                                        {
                                            '--share': `${share}%`,
                                            '--turn': i,
                                        } as CSSProperties
                                    }
                                    aria-hidden="true"
                                >
                                    <span>
                                        <img
                                            src={src(width)}
                                            srcSet={`${src(width / 2)} ${width / 2}w, ${src(width)} ${width}w`}
                                            sizes="(min-width: 1101px) 22vw, (min-width: 641px) 42vw, 80vw"
                                            width={width}
                                            height={height}
                                            alt=""
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </span>
                                </div>
                                <h3>{fleetGroups[group][locale]}</h3>
                                <ul>
                                    {items.map((item) => {
                                        const name = item.name[locale];
                                        const on = list.includes(item.slug);

                                        return (
                                            <li
                                                key={item.slug}
                                                className={cn(on && 'is-on')}
                                            >
                                                <Link
                                                    href={href(
                                                        `/fleet/${item.slug}`,
                                                    )}
                                                >
                                                    <span>{name}</span>
                                                    <bdi>
                                                        {item.range[locale]}
                                                    </bdi>
                                                </Link>
                                                <button
                                                    type="button"
                                                    aria-pressed={on}
                                                    aria-label={(on
                                                        ? m.remove
                                                        : m.add
                                                    ).replace('{name}', name)}
                                                    onClick={() =>
                                                        toggle(item.slug)
                                                    }
                                                >
                                                    <Plus aria-hidden="true" />
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        );
                    })}
                </div>

                <div
                    className={cn(
                        's-mc-bar',
                        list.length > 0 && 's-on-dark is-on',
                    )}
                >
                    <div className="s-mc-list">
                        <b role="status">{count}</b>
                        {list.length === 0 ? (
                            <p>{m.chosen.hint}</p>
                        ) : (
                            <ul>
                                {list.map((slug, i) => {
                                    const name = machineNames(list, locale)[i];

                                    return (
                                        <li key={slug}>
                                            <button
                                                type="button"
                                                aria-label={m.remove.replace(
                                                    '{name}',
                                                    name,
                                                )}
                                                onClick={() => toggle(slug)}
                                            >
                                                {name}
                                                <X aria-hidden="true" />
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                    {list.length > 0 && (
                        <button
                            type="button"
                            className="s-mc-clear"
                            onClick={clear}
                        >
                            {m.clear}
                        </button>
                    )}
                    <ButtonLink
                        href={
                            list.length > 0
                                ? `${href('/quote')}?equipment=${list.join(',')}`
                                : href('/quote')
                        }
                    >
                        {m.ask}
                    </ButtonLink>
                </div>

                <p className="s-mc-other">
                    <b>{m.other.title}</b> {m.other.body}{' '}
                    <Link
                        href={`${href('/quote')}?equipment=not-sure`}
                        className="s-arrow-link"
                    >
                        {m.other.link}
                        <ArrowRight className="s-flip" aria-hidden="true" />
                    </Link>
                </p>
            </div>
        </section>
    );
}
