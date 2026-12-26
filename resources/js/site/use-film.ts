import { useEffect, useRef, useState } from 'react';
import { pickFilm } from '@/site/media';
import type { Film } from '@/site/media';

/**
 * Plays a muted, looping film while the element it sits in is on screen,
 * and stops it when that element leaves. The file is only fetched the
 * first time it is needed. Visitors who pause it, prefer reduced motion or
 * save data get the still instead.
 *
 * Give `host` to the element to watch and `video` to the <video>. `bar`,
 * if used, is scaled along its width as the film plays. If the film ends
 * on a closing card (`film.card`), `host` carries the class `is-card`
 * while that card is on screen.
 */
export function useFilm<T extends HTMLElement>(film: Film, threshold = 0.05) {
    const host = useRef<T>(null);
    const video = useRef<HTMLVideoElement>(null);
    const bar = useRef<HTMLElement>(null);
    const wantsPlay = useRef(true);
    const [started, setStarted] = useState(false);
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const el = video.current;
        const watched = host.current;

        if (!el || !watched) {
            return;
        }

        const connection = (
            navigator as Navigator & { connection?: { saveData?: boolean } }
        ).connection;

        wantsPlay.current =
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
            connection?.saveData !== true;

        let raf = 0;

        // The bar is drawn straight on the element: it moves every frame,
        // and React has nothing else to re-render.
        const draw = () => {
            if (bar.current) {
                const length = el.duration || 0;

                bar.current.style.transform = `scaleX(${length ? el.currentTime / length : 0})`;
            }

            if (film.card !== undefined) {
                watched.classList.toggle(
                    'is-card',
                    el.currentTime >= film.card,
                );
            }
        };
        const loop = () => {
            draw();
            raf = requestAnimationFrame(loop);
        };
        const onPlaying = () => {
            setStarted(true);
            setPlaying(true);
            cancelAnimationFrame(raf);

            if (bar.current || film.card !== undefined) {
                raf = requestAnimationFrame(loop);
            }
        };
        const onPause = () => {
            setPlaying(false);
            cancelAnimationFrame(raf);
        };

        el.addEventListener('playing', onPlaying);
        el.addEventListener('pause', onPause);

        // Only decode video while it is actually visible.
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && wantsPlay.current) {
                    if (!el.getAttribute('src')) {
                        el.src = pickFilm(film);
                    }

                    el.play().catch(() => {});
                } else {
                    el.pause();
                }
            },
            { threshold },
        );

        observer.observe(watched);

        return () => {
            observer.disconnect();
            cancelAnimationFrame(raf);
            watched.classList.remove('is-card');
            el.removeEventListener('playing', onPlaying);
            el.removeEventListener('pause', onPause);
        };
    }, [film, threshold]);

    const toggle = () => {
        const el = video.current;

        if (!el) {
            return;
        }

        if (el.paused) {
            wantsPlay.current = true;

            if (!el.getAttribute('src')) {
                el.src = pickFilm(film);
            }

            el.play().catch(() => {});
        } else {
            wantsPlay.current = false;
            el.pause();
        }
    };

    return { host, video, bar, started, playing, toggle };
}
