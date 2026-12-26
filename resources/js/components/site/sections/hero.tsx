import { Pause, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { ButtonLink, Lines } from '@/components/site/primitives';
import { cn } from '@/lib/utils';
import { useLocale } from '@/site/i18n';
import { heroFilm } from '@/site/media';
import { useFilm } from '@/site/use-film';

const rise = (order: number) => ({ '--rise': order }) as CSSProperties;

/**
 * The opening screen of the home page. The film fills the whole screen and
 * is left clear: it is only shaded under the menu and softly behind the
 * words, which sit in the middle.
 * To change the film, see resources/js/site/media.ts.
 */
export function Hero() {
    const { t, href } = useLocale();
    const { host, video, started, playing, toggle } =
        useFilm<HTMLDivElement>(heroFilm);

    return (
        <section id="top" className="s-hero">
            <div ref={host} className="s-hero-media s-on-dark">
                {/* The still shows at once; the film fades in over it. */}
                <img
                    src={heroFilm.poster}
                    alt=""
                    fetchPriority="high"
                    decoding="async"
                />
                <video
                    ref={video}
                    className={cn(started && 'is-ready')}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    tabIndex={-1}
                />

                <div className="s-hero-copy">
                    <div className="s-wrap">
                        <h1 className="s-display s-rise" style={rise(0)}>
                            <Lines lines={t.hero.lines} />
                        </h1>
                        <span
                            className="s-hero-rule s-rise"
                            style={rise(1)}
                            aria-hidden="true"
                        />
                        <p className="s-hero-lede s-rise" style={rise(2)}>
                            {t.hero.body}
                        </p>
                        <div className="s-hero-actions s-rise" style={rise(3)}>
                            <ButtonLink href={href('/quote')} size="lg">
                                {t.hero.primary}
                            </ButtonLink>
                            <a
                                href="#fleet"
                                className="s-btn s-btn-glass s-btn-lg"
                            >
                                {t.hero.secondary}
                            </a>
                        </div>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={toggle}
                    className="s-round s-hero-toggle s-fade"
                    aria-label={
                        playing ? t.hero.video.pause : t.hero.video.play
                    }
                    title={playing ? t.hero.video.pause : t.hero.video.play}
                >
                    {playing ? (
                        <Pause aria-hidden="true" />
                    ) : (
                        <Play aria-hidden="true" />
                    )}
                </button>
            </div>
        </section>
    );
}
