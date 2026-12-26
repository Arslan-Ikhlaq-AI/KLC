import { useLayoutEffect, useRef, useState } from 'react';

/**
 * Holds a block back until a good share of it has scrolled into view.
 * "wait" while it is held and "in" once it is on screen, which is at once
 * when the page opens with it showing. It stays unset on the server and
 * for visitors who prefer no motion, and the block is then simply shown.
 */
export function useArrival<T extends HTMLElement>(share = 0.25) {
    const ref = useRef<T>(null);
    const [state, setState] = useState<'wait' | 'in'>();

    useLayoutEffect(() => {
        const el = ref.current;

        if (
            !el ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const box = el.getBoundingClientRect();

        if (box.top + box.height * share < window.innerHeight) {
            setState('in');

            return;
        }

        setState('wait');

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setState('in');
                    observer.disconnect();
                }
            },
            { threshold: share },
        );

        observer.observe(el);

        return () => observer.disconnect();
    }, [share]);

    return [ref, state] as const;
}
