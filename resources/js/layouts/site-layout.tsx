import '@fontsource-variable/urbanist/wght.css';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/ibm-plex-sans-arabic/400.css';
import '@fontsource/ibm-plex-sans-arabic/500.css';
import '@fontsource/ibm-plex-sans-arabic/600.css';
import '@fontsource/ibm-plex-sans-arabic/700.css';

import { usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { CallBar, WhatsAppButton } from '@/components/site/chrome';
import { CookieNotice } from '@/components/site/cookie-notice';
import { Cursor } from '@/components/site/cursor';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { Hook } from '@/components/site/hook';
import { useLocale } from '@/site/i18n';

export default function SiteLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const { locale, dir } = useLocale();
    const root = useRef<HTMLDivElement>(null);

    // The blade template sets lang/dir on first load; keep them right when
    // the visitor switches language without a full reload.
    useLayoutEffect(() => {
        const html = document.documentElement;
        html.lang = locale;
        html.dir = dir;
        html.classList.add('klc');

        return () => {
            html.lang = 'en';
            html.dir = 'ltr';
            html.classList.remove('klc');
        };
    }, [locale, dir]);

    // Sections below the fold fade up as they scroll into view, one after
    // another when several arrive together. Anything already on screen is
    // left alone, so nothing flickers on load.
    useEffect(() => {
        const el = root.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const nodes = Array.from(
            el.querySelectorAll<HTMLElement>('[data-reveal]'),
        );
        const observer = new IntersectionObserver(
            (entries) => {
                let order = 0;

                for (const entry of entries) {
                    if (!entry.isIntersecting) {
                        continue;
                    }

                    const node = entry.target as HTMLElement;
                    const wait = Math.min(order++, 6) * 90;

                    // The delay is cleared afterwards so it does not slow
                    // down the element's own hover effects.
                    node.style.transitionDelay = `${wait}ms`;
                    node.classList.remove('is-pending');
                    window.setTimeout(() => {
                        node.style.transitionDelay = '';
                    }, wait + 1000);
                    observer.unobserve(node);
                }
            },
            { rootMargin: '0px 0px -8% 0px' },
        );

        for (const node of nodes) {
            if (node.getBoundingClientRect().top > window.innerHeight * 0.92) {
                node.classList.add('is-pending');
                observer.observe(node);
            }
        }

        return () => {
            observer.disconnect();
            nodes.forEach((node) => node.classList.remove('is-pending'));
        };
    }, [url]);

    return (
        <div
            ref={root}
            dir={dir}
            lang={locale}
            className="klc-site min-h-screen overflow-x-clip"
        >
            <a
                href="#main"
                className="s-btn s-btn-dark sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[60]"
            >
                Skip to content
            </a>
            <Header />
            <Hook />
            <main id="main">{children}</main>
            <Footer />
            <WhatsAppButton />
            <CallBar />
            <CookieNotice />
            <Cursor />
        </div>
    );
}
