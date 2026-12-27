import { usePage } from '@inertiajs/react';
import { useRef } from 'react';
import { useScrollFrame } from '@/components/site/chrome';
import { headingText } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';
import { showreel } from '@/site/media';
import { useFilm } from '@/site/use-film';

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * The film, as a rounded card that opens to the full width of the screen
 * while the page is scrolled, holds there, then lets go. On phones, and
 * for visitors who prefer reduced motion, it stays a card. It plays only
 * while it is on screen, and a thin line at its foot shows how far it has
 * run; there is no button, but a click on the film holds it or plays it.
 * To change the film, see resources/js/site/media.ts.
 */
export function Film() {
    const { t } = useLocale();
    const { url } = usePage();
    const stage = useRef<HTMLDivElement>(null);
    const { host, video, bar, started, toggle } = useFilm<HTMLDivElement>(
        showreel,
        0.3,
    );

    // How far the card has opened, 0 to 1, handed to the stylesheet.
    useScrollFrame(() => {
        const el = stage.current;

        if (!el) {
            return;
        }

        const room = el.offsetHeight - window.innerHeight;
        const done =
            room > 0 ? clamp(-el.getBoundingClientRect().top / room) : 0;
        // Open over the first three quarters of the scroll, then hold.
        const open = clamp(done / 0.75);
        const eased = 1 - (1 - open) ** 3;

        el.style.setProperty('--p', eased.toFixed(4));
    }, url);

    return (
        <section id="film" className="s-feature">
            <div ref={stage} className="s-fm-stage">
                <div ref={host} className="s-fm-media s-on-dark">
                    <img
                        src={showreel.poster}
                        alt=""
                        loading="lazy"
                        decoding="async"
                    />
                    <video
                        ref={video}
                        className={cn(started && 'is-ready')}
                        muted
                        loop
                        playsInline
                        preload="none"
                        aria-label={t.film.intro}
                        onClick={toggle}
                    />

                    <div className="s-fm-copy">
                        <p className="s-eyebrow">{t.film.label}</p>
                        <h2 className="s-display s-h2 mt-4">
                            {headingText(t.film.lines)}
                        </h2>
                        <p className="s-lead mt-4 max-w-[40ch]">
                            {t.film.intro}
                        </p>
                    </div>

                    <span className="s-fm-prog" aria-hidden="true">
                        <i ref={bar} />
                    </span>
                </div>
            </div>
        </section>
    );
}
