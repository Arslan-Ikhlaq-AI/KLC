import { Head, useForm } from '@inertiajs/react';
import { ChartNoAxesColumn, Lock, Megaphone, UserRound } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { AdminPage, Field, Panel } from '@/components/admin/parts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Category = 'preferences' | 'statistics' | 'marketing';

/** Each kind of cookie, and where on the site it is put to use. */
const KINDS: { id: Category; name: string; use: string; Icon: LucideIcon }[] = [
    {
        id: 'preferences',
        Icon: UserRound,
        name: 'Preferences',
        use: 'The site opens in the language the visitor last used, and the quote form remembers their name, company, phone and email.',
    },
    {
        id: 'statistics',
        Icon: ChartNoAxesColumn,
        name: 'Statistics',
        use: 'Counts visits for the Visitors page and the dashboard. Google Analytics runs too, if you add its ID below.',
    },
    {
        id: 'marketing',
        Icon: Megaphone,
        name: 'Marketing',
        use: 'Remembers the advert that brought a visitor for 90 days, and saves it with their quote request as “Came from”.',
    },
];

/** One setting to a line: what it is, what it does, and its switch. */
function Row({
    id,
    name,
    Icon,
    children,
    on,
    onChange,
}: {
    id: string;
    name: string;
    Icon?: LucideIcon;
    children: ReactNode;
    on?: boolean;
    /** Left out for what cannot be switched off. */
    onChange?: (on: boolean) => void;
}) {
    return (
        <div className="flex items-start gap-4">
            {Icon && (
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/15 text-foreground">
                    <Icon className="size-[1.1rem]" aria-hidden="true" />
                </span>
            )}
            <div className="min-w-0 flex-1">
                {onChange ? (
                    <Label htmlFor={id}>{name}</Label>
                ) : (
                    <p className="text-sm leading-none font-medium">{name}</p>
                )}
                <p
                    id={`${id}-use`}
                    className="mt-1.5 text-sm text-muted-foreground"
                >
                    {children}
                </p>
            </div>
            {onChange ? (
                <input
                    id={id}
                    type="checkbox"
                    role="switch"
                    className="s-ckswitch"
                    aria-describedby={`${id}-use`}
                    checked={on}
                    onChange={(event) => onChange(event.target.checked)}
                />
            ) : (
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
                    Always on
                </span>
            )}
        </div>
    );
}

export default function CookieSettings({
    settings,
}: {
    settings: {
        banner: boolean;
        categories: Category[];
        analyticsId: string | null;
    };
}) {
    const form = useForm({
        banner: settings.banner,
        categories: settings.categories,
        analyticsId: settings.analyticsId ?? '',
    });
    const { data, setData } = form;

    return (
        <AdminPage
            narrow
            title="Cookies"
            description={
                <>
                    What visitors are asked, and what the site does with a yes.
                    They see the full list on the{' '}
                    <a
                        href="/cookies"
                        target="_blank"
                        rel="noreferrer"
                        className="text-foreground underline underline-offset-4"
                    >
                        cookie page
                    </a>
                    .
                </>
            }
        >
            <Head title="Cookie settings" />
            <form
                className="grid gap-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.put('/dashboard/cookies', {
                        preserveScroll: true,
                        onSuccess: () => form.setDefaults(),
                    });
                }}
            >
                <Panel title="Cookie notice">
                    <Row
                        id="banner"
                        name="Show the notice to new visitors"
                        on={data.banner}
                        onChange={(on) => setData('banner', on)}
                    >
                        It offers “Accept all”, “Necessary only” and “Cookie
                        settings”, and remembers the answer for six months.
                        Without the notice, optional cookies stay off unless a
                        visitor turns them on from the cookie page.
                    </Row>
                </Panel>
                <Panel
                    title="Kinds of cookie in use"
                    description="Turn one off and the site stops using it and stops asking about it."
                >
                    <ul className="divide-y">
                        <li className="pb-5">
                            <Row id="necessary" name="Necessary" Icon={Lock}>
                                Signing in, sending forms safely, and
                                remembering the cookie answer itself.
                            </Row>
                        </li>
                        {KINDS.map((kind) => (
                            <li key={kind.id} className="py-5 last:pb-0">
                                <Row
                                    id={kind.id}
                                    name={kind.name}
                                    Icon={kind.Icon}
                                    on={data.categories.includes(kind.id)}
                                    onChange={(on) =>
                                        setData(
                                            'categories',
                                            KINDS.map(({ id }) => id).filter(
                                                (id) =>
                                                    id === kind.id
                                                        ? on
                                                        : data.categories.includes(
                                                              id,
                                                          ),
                                            ),
                                        )
                                    }
                                >
                                    {kind.use}
                                </Row>
                            </li>
                        ))}
                    </ul>
                </Panel>
                {data.categories.includes('statistics') && (
                    <Panel
                        title="Google Analytics"
                        description="Optional. The Visitors page works without it."
                    >
                        <Field
                            id="analyticsId"
                            label="Measurement ID"
                            error={form.errors.analyticsId}
                        >
                            <Input
                                id="analyticsId"
                                className="max-w-xs"
                                placeholder="G-XXXXXXXXXX"
                                value={data.analyticsId}
                                onChange={(event) =>
                                    setData(
                                        'analyticsId',
                                        event.target.value.trim().toUpperCase(),
                                    )
                                }
                            />
                        </Field>
                    </Panel>
                )}
                <Button
                    className="w-fit"
                    disabled={form.processing || !form.isDirty}
                >
                    Save
                </Button>
            </form>
        </AdminPage>
    );
}

CookieSettings.layout = {
    breadcrumbs: [{ title: 'Cookies', href: '/dashboard/cookies' }],
};
