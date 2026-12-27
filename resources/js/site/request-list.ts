import { useCallback, useState } from 'react';
import { fleet } from '@/site/content/fleet';

/**
 * The machines a visitor has put on their list on the home page, by slug.
 * Held here, outside the page, so that the list is still there when they
 * come back from reading about a machine. Nothing is written to the
 * device: opening the site afresh starts with an empty list.
 */
let kept: string[] = [];

export function useRequestList() {
    const [list, setList] = useState(kept);

    const save = useCallback((next: string[]) => {
        kept = next;
        setList(next);
    }, []);

    return {
        list,
        toggle: (slug: string) =>
            save(
                list.includes(slug)
                    ? list.filter((one) => one !== slug)
                    : // Kept in the order of the fleet, whatever was pressed first.
                      fleet
                          .map((item) => item.slug)
                          .filter((one) => one === slug || list.includes(one)),
            ),
        clear: () => save([]),
    };
}
