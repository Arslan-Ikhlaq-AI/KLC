import { usePage } from '@inertiajs/react';
import { copy } from '@/site/content/copy';

export type Locale = 'en' | 'ar';

/**
 * Locale, copy and URL helpers for the public site.
 * English lives at the root, Arabic under /ar.
 */
export function useLocale() {
    const page = usePage();
    const locale: Locale = page.props.locale === 'ar' ? 'ar' : 'en';
    const prefix = locale === 'ar' ? '/ar' : '';

    const href = (path = '/'): string => {
        if (path === '/') {
            return prefix || '/';
        }

        if (path.startsWith('/#')) {
            return `${prefix || '/'}${path.slice(1)}`;
        }

        return `${prefix}${path}`;
    };

    // The same page in the other language.
    const [pathname, query] = page.url.split('?');
    const bare = pathname.replace(/^\/ar(?=\/|$)/, '') || '/';
    const otherPath =
        locale === 'ar' ? bare : bare === '/' ? '/ar' : `/ar${bare}`;
    const switchHref = query ? `${otherPath}?${query}` : otherPath;

    return {
        locale,
        isRtl: locale === 'ar',
        dir: locale === 'ar' ? ('rtl' as const) : ('ltr' as const),
        t: copy[locale],
        href,
        switchHref,
        /** Path without the locale prefix, e.g. "/fleet". */
        path: bare,
    };
}
