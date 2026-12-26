import { Head, router, useForm } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useState } from 'react';
import { AdminPage, Choice, Field, Panel } from '@/components/admin/parts';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Settings = {
    recipients: string;
    host: string;
    port: number;
    security: string;
    username: string;
    from_address: string;
    from_name: string;
};

const PORTS: Record<string, number> = { tls: 587, ssl: 465, none: 25 };

export default function EmailSettings({
    settings,
    hasPassword,
    ready,
}: {
    settings: Settings;
    hasPassword: boolean;
    ready: boolean;
}) {
    const form = useForm({ ...settings, password: '' });
    const { data, setData, errors } = form;
    const [testing, setTesting] = useState(false);
    const [testError, setTestError] = useState<string>();
    const gmail = data.host.trim().toLowerCase() === 'smtp.gmail.com';

    const text = (key: Exclude<keyof Settings, 'port' | 'security'>) => ({
        id: key,
        value: data[key],
        'aria-invalid': errors[key] ? true : undefined,
        onChange: (event: { target: { value: string } }) =>
            setData(key, event.target.value),
    });

    return (
        <AdminPage
            narrow
            title="Email"
            description="Where quote requests are sent, and the account the website sends them from."
        >
            <Head title="Email settings" />

            <form
                className="grid gap-6"
                onSubmit={(event) => {
                    event.preventDefault();
                    setTestError(undefined);
                    form.put('/dashboard/email', {
                        preserveScroll: true,
                        onSuccess: () => {
                            form.setDefaults({ ...data, password: '' });
                            form.reset('password');
                        },
                    });
                }}
            >
                <Panel title="Who is told about a new quote request">
                    <Field
                        id="recipients"
                        label="Send to"
                        hint="For more than one address, put a comma between them."
                        error={errors.recipients}
                    >
                        <Input {...text('recipients')} required />
                    </Field>
                </Panel>

                <Panel
                    title="SMTP account"
                    description="The mailbox that sends the emails. Password reset emails use it too."
                >
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mb-5"
                        onClick={() =>
                            setData((now) => ({
                                ...now,
                                host: 'smtp.gmail.com',
                                port: 587,
                                security: 'tls',
                            }))
                        }
                    >
                        Fill in for Gmail
                    </Button>
                    {gmail && (
                        <p className="mb-5 rounded-md bg-brand-tint px-4 py-3 text-sm text-ink">
                            Gmail does not accept your normal password here.
                            Turn on 2-Step Verification, then{' '}
                            <a
                                href="https://myaccount.google.com/apppasswords"
                                target="_blank"
                                rel="noreferrer"
                                className="font-medium underline underline-offset-4"
                            >
                                create an app password
                            </a>{' '}
                            and paste its 16 letters below. The username is your
                            full Gmail address.
                        </p>
                    )}

                    <div className="grid gap-5 sm:grid-cols-6">
                        <Field
                            id="host"
                            label="Server"
                            className="sm:col-span-6"
                            error={errors.host}
                        >
                            <Input
                                {...text('host')}
                                placeholder="smtp.example.com"
                                required
                            />
                        </Field>
                        <Field
                            id="security"
                            label="Security"
                            className="sm:col-span-4"
                            error={errors.security}
                        >
                            <Choice
                                id="security"
                                value={data.security}
                                onChange={(event) => {
                                    const security = event.target.value;
                                    setData((now) => ({
                                        ...now,
                                        security,
                                        port: PORTS[security] ?? now.port,
                                    }));
                                }}
                            >
                                <option value="tls">TLS (STARTTLS)</option>
                                <option value="ssl">SSL</option>
                                <option value="none">
                                    None, not encrypted
                                </option>
                            </Choice>
                        </Field>
                        <Field
                            id="port"
                            label="Port"
                            className="sm:col-span-2"
                            error={errors.port}
                        >
                            <Input
                                id="port"
                                type="number"
                                min={1}
                                max={65535}
                                required
                                value={data.port || ''}
                                onChange={(event) =>
                                    setData('port', Number(event.target.value))
                                }
                            />
                        </Field>
                        <Field
                            id="username"
                            label="Username"
                            className="sm:col-span-3"
                            error={errors.username}
                        >
                            <Input {...text('username')} autoComplete="off" />
                        </Field>
                        <Field
                            id="password"
                            label="Password"
                            className="sm:col-span-3"
                            hint={
                                hasPassword
                                    ? 'Saved. Leave empty to keep it.'
                                    : 'Stored encrypted.'
                            }
                            error={errors.password}
                        >
                            <PasswordInput
                                id="password"
                                autoComplete="new-password"
                                value={data.password}
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                            />
                        </Field>
                        <Field
                            id="from_address"
                            label="From address"
                            className="sm:col-span-3"
                            hint="Usually the same as the username."
                            error={errors.from_address}
                        >
                            <Input
                                {...text('from_address')}
                                type="email"
                                required
                            />
                        </Field>
                        <Field
                            id="from_name"
                            label="From name"
                            className="sm:col-span-3"
                            error={errors.from_name}
                        >
                            <Input {...text('from_name')} required />
                        </Field>
                    </div>
                </Panel>

                <div className="flex flex-wrap items-center gap-3">
                    <Button disabled={form.processing}>Save</Button>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!ready || form.isDirty || testing}
                        onClick={() =>
                            router.post(
                                '/dashboard/email/test',
                                {},
                                {
                                    preserveScroll: true,
                                    onStart: () => {
                                        setTesting(true);
                                        setTestError(undefined);
                                    },
                                    onError: (found) =>
                                        setTestError(found.test),
                                    onFinish: () => setTesting(false),
                                },
                            )
                        }
                    >
                        <Send aria-hidden="true" />
                        {testing ? 'Sending…' : 'Send a test email'}
                    </Button>
                    {(!ready || form.isDirty) && (
                        <p className="text-sm text-muted-foreground">
                            Save first, then send a test.
                        </p>
                    )}
                </div>
                {testError && (
                    <div role="alert">
                        <p className="text-sm font-medium">
                            The test email was not sent. The mail server said:
                        </p>
                        <InputError
                            className="mt-1 break-words"
                            message={testError}
                        />
                    </div>
                )}
            </form>
        </AdminPage>
    );
}

EmailSettings.layout = {
    breadcrumbs: [{ title: 'Email', href: '/dashboard/email' }],
};
