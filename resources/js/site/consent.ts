import { usePage } from '@inertiajs/react';
import { useSyncExternalStore } from 'react';

/**
 * What the visitor has answered to the cookie notice, and the few things
 * the site keeps once it is allowed to. The answer is a cookie of its own,
 * "p1.s0.m1": a letter for each kind asked about, 1 for yes. A kind that
 * is switched on in the admin later is not in it, so it is asked about.
 *
 * The server reads the same cookies: see app/Support/CookieConsent.php.
 */
export type Category = 'preferences' | 'statistics' | 'marketing';
export type Answer = Partial<Record<Category, boolean>>;

const CATEGORIES: Category[] = ['preferences', 'statistics', 'marketing'];
const CONSENT = 'klc_cookies';
const DAY = 60 * 60 * 24;
const SIX_MONTHS = DAY * 182;
const listeners = new Set<() => void>();

function readCookie(name: string): string | null {
    const found = document.cookie
        .split('; ')
        .find((pair) => pair.startsWith(`${name}=`));

    return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
}

function writeCookie(name: string, value: string, seconds: number): void {
    const secure = location.protocol === 'https:' ? ';Secure' : '';

    document.cookie = `${name}=${encodeURIComponent(value)};path=/;max-age=${seconds};SameSite=Lax${secure}`;
}

const dropCookie = (name: string) => writeCookie(name, '', 0);

function parse(raw: string | null | undefined): Answer {
    const parts = (raw ?? '').split('.');

    return Object.fromEntries(
        CATEGORIES.flatMap((category) => {
            const part = parts.find((text) => text[0] === category[0]);

            return part ? [[category, part === `${category[0]}1`]] : [];
        }),
    );
}

/** Saves the answer, and clears what is no longer allowed. */
export function setAnswer(answer: Answer): void {
    const text = CATEGORIES.filter((category) => category in answer)
        .map((category) => `${category[0]}${answer[category] ? 1 : 0}`)
        .join('.');

    // "n" is the answer to a notice that had nothing to ask about.
    writeCookie(CONSENT, text || 'n', SIX_MONTHS);

    if (!answer.preferences) {
        dropCookie('klc_lang');
        localStorage.removeItem(DETAILS);
    }

    if (!answer.statistics) {
        dropCookie('klc_visitor');
    }

    if (!answer.marketing) {
        dropCookie('klc_source');
    }

    listeners.forEach((tell) => tell());
}

function subscribe(tell: () => void) {
    listeners.add(tell);

    return () => {
        listeners.delete(tell);
    };
}

/**
 * The visitor's answer. `ready` is false until the page is live in the
 * browser; `asks` says there is something they have not answered yet.
 */
export function useAnswer() {
    const { categories } = usePage().props.cookies;
    const raw = useSyncExternalStore<string | null | undefined>(
        subscribe,
        () => readCookie(CONSENT),
        () => undefined,
    );
    const answer = parse(raw);

    return {
        ready: raw !== undefined,
        answered: typeof raw === 'string',
        asks:
            raw === null ||
            categories.some((category) => !(category in answer)),
        answer,
    };
}

/** Whether the site may use this kind of cookie for this visitor. */
export function useAllowed(category: Category): boolean {
    const { categories } = usePage().props.cookies;
    const { answer } = useAnswer();

    return categories.includes(category) && answer[category] === true;
}

// ── Preferences ─────────────────────────────────────────────────────────

/** Kept in the browser only, so it is not sent along with every page. */
const DETAILS = 'klc_details';

type Details = { name: string; company: string; phone: string; email: string };

export function rememberDetails({ name, company, phone, email }: Details) {
    localStorage.setItem(
        DETAILS,
        JSON.stringify({ name, company, phone, email, at: Date.now() }),
    );
}

export function recallDetails(): Details | null {
    try {
        const saved = JSON.parse(localStorage.getItem(DETAILS) ?? 'null') as
            | (Details & { at: number })
            | null;

        if (saved && Date.now() - saved.at < SIX_MONTHS * 1000) {
            return saved;
        }

        localStorage.removeItem(DETAILS);
    } catch {
        // Unreadable: as if nothing had been saved.
    }

    return null;
}

export const rememberLanguage = (locale: string) =>
    writeCookie('klc_lang', locale, SIX_MONTHS);

// ── Statistics ──────────────────────────────────────────────────────────

let lastCounted = '';

/** Tells the site's own counter that a page was opened. */
export function countVisit(path: string, locale: string): void {
    // React runs effects twice while developing; a page counts once.
    if (lastCounted === `${locale}${path}`) {
        return;
    }

    let visitor = readCookie('klc_visitor');

    if (!visitor) {
        visitor = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) =>
            n.toString(16).padStart(2, '0'),
        ).join('');
        writeCookie('klc_visitor', visitor, SIX_MONTHS);
    }

    let referrer: string | null = null;

    if (lastCounted === '' && document.referrer) {
        const host = new URL(document.referrer).hostname.replace(/^www\./, '');
        referrer = host === location.hostname ? null : host;
    }

    lastCounted = `${locale}${path}`;

    void fetch('/visits', {
        method: 'POST',
        keepalive: true,
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-XSRF-TOKEN': readCookie('XSRF-TOKEN') ?? '',
        },
        body: JSON.stringify({ path, locale, referrer }),
        // A visit that could not be counted is not the visitor's problem.
    }).catch(() => undefined);
}

type AnalyticsWindow = Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
} & Record<`ga-disable-${string}`, boolean | undefined>;

/** Starts Google Analytics. Called only once statistics are allowed. */
export function startAnalytics(id: string): void {
    const page = window as unknown as AnalyticsWindow;

    page[`ga-disable-${id}`] = false;

    if (page.gtag) {
        return;
    }

    page.dataLayer = [];
    page.gtag = function gtag() {
        // Google's script reads the arguments object itself, not an array.
        // oxlint-disable-next-line prefer-rest-params
        page.dataLayer?.push(arguments);
    };
    page.gtag('js', new Date());
    page.gtag('config', id);

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.append(script);
}

/** Stops it again and clears its cookies, when permission is withdrawn. */
export function stopAnalytics(id: string): void {
    (window as unknown as AnalyticsWindow)[`ga-disable-${id}`] = true;

    const host = location.hostname;
    const parent = host.split('.').slice(-2).join('.');

    for (const pair of document.cookie.split('; ')) {
        const name = pair.split('=')[0];

        if (name === '_ga' || name.startsWith('_ga_')) {
            for (const domain of [
                '',
                `;domain=${host}`,
                `;domain=.${parent}`,
            ]) {
                document.cookie = `${name}=;path=/;max-age=0${domain}`;
            }
        }
    }
}

// ── Marketing ───────────────────────────────────────────────────────────

/**
 * The advert that brought the visitor, read from the address they arrived
 * at: ?utm_source=google&utm_medium=cpc&utm_campaign=dubai-cranes. Taken
 * down when the page opens, because the visitor may answer the notice
 * only after moving on to another page.
 */
const arrivedFrom = (() => {
    if (typeof window === 'undefined') {
        return null;
    }

    const query = new URLSearchParams(location.search);
    const parts = ['utm_source', 'utm_medium', 'utm_campaign']
        .map((key) => query.get(key)?.trim())
        .filter(Boolean);

    if (parts.length > 0) {
        return parts.join(' / ').slice(0, 180);
    }

    return query.has('gclid')
        ? 'google / ads'
        : query.has('fbclid')
          ? 'facebook'
          : null;
})();

/** Remembers the advert for 90 days, for the quote request that follows. */
export function rememberSource(): void {
    if (arrivedFrom) {
        writeCookie('klc_source', arrivedFrom, DAY * 90);
    }
}
