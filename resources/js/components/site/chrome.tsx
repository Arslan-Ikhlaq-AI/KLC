import { Link, usePage } from '@inertiajs/react';
import { MessageCircle, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ButtonArrow } from '@/components/site/primitives';
import { useLocale } from '@/site/i18n';

/** How far down the page the visitor is, from 0 to 1. */
export function scrollProgress(): number {
    const room = document.documentElement.scrollHeight - window.innerHeight;

    return room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0;
}

/**
 * Calls `update` on scroll and resize, at most once a frame, and once when
 * the page changes so everything starts in the right place.
 */
export function useScrollFrame(update: () => void, key: string) {
    const latest = useRef(update);

    useEffect(() => {
        latest.current = update;
    });

    useEffect(() => {
        let frame = 0;
        const run = () => {
            frame = 0;
            latest.current();
        };
        const queue = () => {
            if (!frame) {
                frame = requestAnimationFrame(run);
            }
        };

        queue();
        // Sections below the fold take their final height a moment later.
        const settle = window.setTimeout(queue, 600);

        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);

        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(settle);
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
        };
    }, [key]);
}

/**
 * The WhatsApp button in the corner of wide screens. It comes in once the
 * top of the page, which has its own buttons, has been scrolled past.
 */
export function WhatsAppButton() {
    const { company } = usePage().props;
    const { url } = usePage();
    const { t } = useLocale();
    const [away, setAway] = useState(true);

    useEffect(() => {
        const update = () => setAway(window.scrollY < window.innerHeight * 0.5);

        update();
        window.addEventListener('scroll', update, { passive: true });

        return () => window.removeEventListener('scroll', update);
    }, [url]);

    if (!company.whatsapp) {
        return null;
    }

    return (
        <a
            href={`https://wa.me/${company.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className={`s-fab${away ? ' is-away' : ''}`}
            aria-label={t.common.whatsapp}
            title={t.common.whatsapp}
            tabIndex={away ? -1 : undefined}
        >
            <MessageCircle aria-hidden="true" />
        </a>
    );
}

/**
 * On phones: call, WhatsApp and "get a quote" stay within reach at the
 * foot of the screen. The bar waits until the hero's own buttons have
 * scrolled away, and steps aside again once the contact form is on screen.
 */
export function CallBar() {
    const { company } = usePage().props;
    const { url } = usePage();
    const { t, href, path } = useLocale();
    const [away, setAway] = useState(true);
    // The quote and contact pages are themselves the way to reach KLC.
    const onQuote = path.startsWith('/quote') || path.startsWith('/contact');

    useEffect(() => {
        const update = () => {
            const form = document.getElementById('contact');
            const formTop = form?.getBoundingClientRect().top ?? Infinity;

            setAway(
                window.scrollY < window.innerHeight * 0.6 ||
                    formTop < window.innerHeight * 0.7,
            );
        };

        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);

        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [url]);

    if (onQuote) {
        return null;
    }

    return (
        <div
            className={`s-callbar${company.whatsapp ? ' has-chat' : ''}${away ? ' is-away' : ''}`}
        >
            {company.whatsapp && (
                <a
                    href={`https://wa.me/${company.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="s-btn s-btn-glass"
                    aria-label={t.common.whatsapp}
                    tabIndex={away ? -1 : undefined}
                >
                    <MessageCircle aria-hidden="true" />
                </a>
            )}
            <a
                href={`tel:${company.phone.replaceAll(' ', '')}`}
                className="s-btn s-btn-glass"
                tabIndex={away ? -1 : undefined}
            >
                <Phone aria-hidden="true" />
                {t.common.call}
            </a>
            <Link
                href={href('/quote')}
                className="s-btn s-btn-primary"
                tabIndex={away ? -1 : undefined}
            >
                {t.nav.quote}
                <ButtonArrow />
            </Link>
        </div>
    );
}
