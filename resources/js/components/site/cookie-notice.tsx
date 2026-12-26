import { Link, usePage } from '@inertiajs/react';
import {
    ArrowLeft,
    ChartNoAxesColumn,
    Cookie,
    Lock,
    Megaphone,
    SlidersHorizontal,
    UserRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import {
    countVisit,
    rememberLanguage,
    rememberSource,
    setAnswer,
    startAnalytics,
    stopAnalytics,
    useAllowed,
    useAnswer,
} from '@/site/consent';
import type { Answer } from '@/site/consent';
import { cookieCopy } from '@/site/content/cookies';
import { useLocale } from '@/site/i18n';

/** The picture beside each kind's name, here and on the cookie page. */
export const cookieIcons = {
    necessary: Lock,
    preferences: UserRound,
    statistics: ChartNoAxesColumn,
    marketing: Megaphone,
};

/**
 * A switch for each kind of cookie in use, with a button that saves them.
 * Optional kinds start off until the visitor has said yes to them.
 */
export function CookieSettings({
    onSaved,
    children,
}: {
    onSaved?: () => void;
    /** More buttons, before the one that saves. */
    children?: ReactNode;
}) {
    const { categories } = usePage().props.cookies;
    const { locale } = useLocale();
    const { answer } = useAnswer();
    const words = cookieCopy[locale];
    // Only what has been switched here; the rest follows the saved answer.
    const [changes, setChanges] = useState<Answer>({});

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                setAnswer(
                    Object.fromEntries(
                        categories.map((category) => [
                            category,
                            changes[category] ?? answer[category] ?? false,
                        ]),
                    ),
                );
                setChanges({});
                onSaved?.();
            }}
        >
            <ul className="s-cookies-kinds">
                <li>
                    <div className="s-cookies-kind">
                        <Lock aria-hidden="true" />
                        <span>
                            <strong>{words.kinds.necessary.name}</strong>
                            <span>{words.kinds.necessary.body}</span>
                        </span>
                        <span className="s-cookies-always">{words.always}</span>
                    </div>
                </li>
                {categories.map((category) => {
                    const Icon = cookieIcons[category];

                    return (
                        <li key={category}>
                            <label className="s-cookies-kind">
                                <Icon aria-hidden="true" />
                                <span>
                                    <strong>
                                        {words.kinds[category].name}
                                    </strong>
                                    <span>{words.kinds[category].body}</span>
                                </span>
                                <input
                                    type="checkbox"
                                    role="switch"
                                    className="s-ckswitch"
                                    checked={
                                        changes[category] ??
                                        answer[category] ??
                                        false
                                    }
                                    onChange={(event) =>
                                        setChanges({
                                            ...changes,
                                            [category]: event.target.checked,
                                        })
                                    }
                                />
                            </label>
                        </li>
                    );
                })}
            </ul>
            <div className="s-cookies-choices">
                {children}
                <button type="submit" className="s-btn s-btn-dark">
                    {words.save}
                </button>
            </div>
        </form>
    );
}

/** Uses each kind of cookie for what it is for, once it is allowed. */
function useCookies() {
    const { analyticsId } = usePage().props.cookies;
    const { locale, path } = useLocale();
    const { ready } = useAnswer();
    const preferences = useAllowed('preferences');
    const statistics = useAllowed('statistics');
    const marketing = useAllowed('marketing');

    useEffect(() => {
        if (preferences) {
            rememberLanguage(locale);
        }
    }, [preferences, locale]);

    useEffect(() => {
        if (statistics) {
            countVisit(path, locale);
        }
    }, [statistics, path, locale]);

    useEffect(() => {
        if (marketing) {
            rememberSource();
        }
    }, [marketing]);

    useEffect(() => {
        if (!ready || !analyticsId) {
            return;
        }

        if (statistics) {
            startAnalytics(analyticsId);
        } else {
            stopAnalytics(analyticsId);
        }
    }, [ready, statistics, analyticsId]);
}

/**
 * The cookie notice: a small card in the corner until it is answered.
 * "Cookie settings" opens the switches in the same card.
 */
export function CookieNotice() {
    const { banner, categories } = usePage().props.cookies;
    const { locale, href, path } = useLocale();
    const { ready, asks } = useAnswer();
    const [open, setOpen] = useState(false);
    const back = useRef<HTMLButtonElement>(null);
    const settings = useRef<HTMLButtonElement>(null);
    const words = cookieCopy[locale];

    useCookies();

    // The button that was pressed goes away with its view, so the keyboard
    // is handed to its counterpart in the new one.
    const show = (settingsOpen: boolean) => {
        flushSync(() => setOpen(settingsOpen));
        (settingsOpen ? back : settings).current?.focus();
    };

    // The cookie page has the same switches in it.
    if (!banner || !ready || !asks || path === '/cookies') {
        return null;
    }

    const all = (yes: boolean) =>
        setAnswer(
            Object.fromEntries(categories.map((category) => [category, yes])),
        );

    return (
        <section
            className="s-cookies"
            aria-label={open ? words.settings : words.title}
        >
            {open && categories.length > 0 ? (
                <>
                    <div className="s-cookies-top">
                        <button
                            ref={back}
                            type="button"
                            className="s-cookies-back"
                            aria-label={words.back}
                            onClick={() => show(false)}
                        >
                            <ArrowLeft className="s-flip" aria-hidden="true" />
                        </button>
                        <p className="s-cookies-title">{words.settings}</p>
                    </div>
                    <CookieSettings>
                        <button
                            type="button"
                            className="s-btn s-btn-primary"
                            onClick={() => all(true)}
                        >
                            {words.accept}
                        </button>
                    </CookieSettings>
                </>
            ) : (
                <>
                    <div className="s-cookies-top">
                        <span className="s-cookies-badge" aria-hidden="true">
                            <Cookie />
                        </span>
                        <p className="s-cookies-title">{words.title}</p>
                    </div>
                    <p>
                        {categories.length > 0 ? words.ask : words.plain}{' '}
                        <Link href={href('/cookies')}>{words.more}</Link>
                    </p>

                    {categories.length === 0 ? (
                        <div className="s-cookies-choices">
                            <button
                                type="button"
                                className="s-btn s-btn-dark"
                                onClick={() => all(false)}
                            >
                                {words.ok}
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Saying no is as easy as saying yes. */}
                            <div className="s-cookies-choices">
                                <button
                                    type="button"
                                    className="s-btn s-btn-dark"
                                    onClick={() => all(false)}
                                >
                                    {words.reject}
                                </button>
                                <button
                                    type="button"
                                    className="s-btn s-btn-primary"
                                    onClick={() => all(true)}
                                >
                                    {words.accept}
                                </button>
                            </div>
                            <button
                                ref={settings}
                                type="button"
                                className="s-cookies-open"
                                onClick={() => show(true)}
                            >
                                <SlidersHorizontal aria-hidden="true" />
                                {words.settings}
                            </button>
                        </>
                    )}
                </>
            )}
        </section>
    );
}
