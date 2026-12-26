import { usePage } from '@inertiajs/react';
import { useState } from 'react';
import { cookieIcons, CookieSettings } from '@/components/site/cookie-notice';
import { SiteHead } from '@/components/site/site-head';
import { cookieCopy } from '@/site/content/cookies';
import { useLocale } from '@/site/i18n';

type Row = [name: string, purpose: string, kept: string];

function KindName({ kind }: { kind: keyof typeof cookieIcons }) {
    const { locale } = useLocale();
    const Icon = cookieIcons[kind];

    return (
        <h3>
            <Icon aria-hidden="true" />
            {cookieCopy[locale].kinds[kind].name}
        </h3>
    );
}

function CookieTable({ rows }: { rows: Row[] }) {
    const { locale } = useLocale();
    const words = cookieCopy[locale].page;

    return (
        <div className="s-cookiepage-table">
            <table>
                <thead>
                    <tr>
                        <th scope="col">{words.name}</th>
                        <th scope="col">{words.purpose}</th>
                        <th scope="col">{words.kept}</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([name, purpose, kept]) => (
                        <tr key={name}>
                            <td>
                                <bdi>{name}</bdi>
                            </td>
                            <td>{purpose}</td>
                            <td className="whitespace-nowrap">{kept}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** The visitor's choice about cookies, and every one the site uses. */
export default function Cookies({
    sessionCookie,
    sessionMinutes,
}: {
    sessionCookie: string;
    sessionMinutes: number;
}) {
    const { cookies } = usePage().props;
    const { locale } = useLocale();
    const [saved, setSaved] = useState(false);
    const all = cookieCopy[locale];
    const words = all.page;
    const visit = words.minutes.replace('{n}', String(sessionMinutes));

    const optional: Record<(typeof cookies.categories)[number], Row[]> = {
        preferences: [
            ['klc_lang', words.language, words.months],
            ['klc_details', words.details, words.months],
        ],
        statistics: [
            ['klc_visitor', words.visitor, words.months],
            ...(cookies.analyticsId
                ? [['_ga, _ga_*', words.ga, words.years] as Row]
                : []),
        ],
        marketing: [['klc_source', words.source, words.days]],
    };

    return (
        <div>
            <SiteHead title={words.title} description={words.intro} />
            {/* Dark, as every page opens: the menu over it is white. */}
            <div className="s-cookiepage-top s-on-dark">
                <div className="s-wrap">
                    <h1 className="s-display s-h2">{words.title}</h1>
                    <p className="s-lead mt-4 max-w-[60ch]">{words.intro}</p>
                </div>
            </div>

            <div className="s-wrap">
                <div className="s-cookiepage">
                    <section className="s-cookiepage-choice">
                        <h2 className="s-display">{words.yours}</h2>
                        <CookieSettings onSaved={() => setSaved(true)} />
                        <p role="status">{saved && all.saved}</p>
                    </section>

                    <section>
                        <h2 className="s-display">{words.list}</h2>
                        <KindName kind="necessary" />
                        <CookieTable
                            rows={[
                                [sessionCookie, words.session, visit],
                                ['XSRF-TOKEN', words.security, visit],
                                ['klc_cookies', words.choice, words.months],
                                [
                                    'appearance, sidebar_state',
                                    words.appearance,
                                    words.year,
                                ],
                            ]}
                        />
                        {cookies.categories.map((category) => (
                            <div key={category}>
                                <KindName kind={category} />
                                <CookieTable rows={optional[category]} />
                            </div>
                        ))}
                        <p className="s-muted mt-6">{words.browser}</p>
                    </section>
                </div>
            </div>
        </div>
    );
}
