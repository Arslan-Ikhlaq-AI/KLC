import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Copy } from '@/site/content/copy';
import { fleet, fleetGroups } from '@/site/content/fleet';
import type { FleetGroup } from '@/site/content/fleet';
import type { Locale } from '@/site/i18n';

/** What is sent when the visitor does not know which machine they need. */
export const NOT_SURE = 'not-sure';

/**
 * The machines wanted, as one field of the quote form. Closed it is as
 * small as the other fields and names what has been chosen; opened it lists
 * every machine by kind, to be ticked, over the fields under it.
 */
export function MachinePicker({
    value,
    chosen,
    onChange,
    error,
    q,
    locale,
}: {
    /** The machines ticked, by slug. */
    value: string[];
    /** The same, by name. */
    chosen: string[];
    onChange: (value: string[]) => void;
    error?: string;
    q: Copy['quote'];
    locale: Locale;
}) {
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    const button = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        const away = (event: PointerEvent) => {
            if (!box.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('pointerdown', away);

        return () => document.removeEventListener('pointerdown', away);
    }, [open]);

    const close = () => {
        setOpen(false);
        button.current?.focus();
    };

    const choice = (slug: string, label: string) => (
        <label key={slug} className="s-pick-one">
            <input
                type="checkbox"
                className="sr-only"
                checked={value.includes(slug)}
                onChange={(event) =>
                    onChange(
                        event.target.checked
                            ? [...value, slug]
                            : value.filter((one) => one !== slug),
                    )
                }
            />
            <span className="s-pick-box" aria-hidden="true">
                <Check />
            </span>
            {label}
        </label>
    );

    return (
        <div
            ref={box}
            id="equipment"
            className="s-field s-pick sm:col-span-full"
            tabIndex={-1}
            onFocus={(event) => {
                // Sent here from elsewhere on the page: go to the field.
                if (event.target === event.currentTarget) {
                    button.current?.focus();
                }
            }}
            onBlur={(event) => {
                // Tabbed on to the next field. A press on plain ground
                // inside the list moves the focus nowhere, and is let be.
                if (
                    event.relatedTarget &&
                    !event.currentTarget.contains(event.relatedTarget)
                ) {
                    setOpen(false);
                }
            }}
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) {
                    event.stopPropagation();
                    close();
                }
            }}
        >
            <span id="equipment-label" className="s-field-label">
                {q.fields.equipment}
            </span>
            <button
                ref={button}
                type="button"
                className={cn('s-input s-pick-field', open && 'is-open')}
                aria-expanded={open}
                aria-controls="equipment-list"
                aria-labelledby="equipment-label equipment-value"
                aria-describedby={error ? 'equipment-error' : undefined}
                data-invalid={error ? true : undefined}
                onClick={() => setOpen(!open)}
            >
                <span id="equipment-value" className="s-pick-value">
                    {chosen.length
                        ? chosen.map((name) => <b key={name}>{name}</b>)
                        : q.fields.equipmentHint}
                </span>
                <ChevronDown aria-hidden="true" />
            </button>
            {error && (
                <p id="equipment-error" className="s-field-err">
                    {error}
                </p>
            )}

            <div
                id="equipment-list"
                className="s-pick-list"
                role="group"
                aria-labelledby="equipment-label"
                hidden={!open}
            >
                <div className="s-pick-groups">
                    {(Object.keys(fleetGroups) as FleetGroup[]).map((group) => (
                        <div key={group}>
                            <p>{fleetGroups[group][locale]}</p>
                            {fleet
                                .filter((item) => item.group === group)
                                .map((item) =>
                                    choice(item.slug, item.name[locale]),
                                )}
                        </div>
                    ))}
                </div>
                <div className="s-pick-foot">
                    {choice(NOT_SURE, q.fields.notSure)}
                    <button type="button" onClick={close}>
                        {q.fields.done}
                    </button>
                </div>
            </div>
        </div>
    );
}
