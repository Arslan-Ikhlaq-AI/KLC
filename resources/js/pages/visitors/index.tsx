import { Head } from '@inertiajs/react';
import { AdminPage, Panel, Tabs, visit } from '@/components/admin/parts';
import { Plot, Ranking } from '@/components/admin/plot';

type Row = { label: string; total: number };

export default function Visitors({
    days,
    totals,
    daily,
    pages,
    referrers,
    devices,
    sources,
    counting,
}: {
    days: number;
    totals: { visitors: number; views: number; quotes: number };
    daily: { day: string; visitors: number; views: number }[];
    pages: Row[];
    referrers: Row[];
    devices: Row[];
    sources: Row[];
    counting: boolean;
}) {
    return (
        <AdminPage
            title="Visitors"
            description={
                counting
                    ? 'Only people who allow statistics cookies are counted, so the real number is higher.'
                    : 'Statistics cookies are turned off on the Cookies page, so new visits are not counted.'
            }
            actions={
                <Tabs
                    label="Period"
                    value={String(days)}
                    onChange={(value) =>
                        visit('/dashboard/visitors', { days: value })
                    }
                    items={[
                        { value: '7', label: '7 days' },
                        { value: '30', label: '30 days' },
                        { value: '90', label: '90 days' },
                    ]}
                />
            }
        >
            <Head title="Visitors" />

            <Panel>
                <dl className="mb-6 flex flex-wrap gap-x-12 gap-y-4">
                    {[
                        ['Visitors', totals.visitors],
                        ['Pages opened', totals.views],
                        ['Quote requests', totals.quotes],
                    ].map(([label, value]) => (
                        <div key={label}>
                            <dt className="text-sm text-muted-foreground">
                                {label}
                            </dt>
                            <dd className="font-display text-3xl font-bold">
                                {value.toLocaleString('en')}
                            </dd>
                        </div>
                    ))}
                </dl>
                <Plot
                    kind="line"
                    name="Visitors"
                    unit={['visitor', 'visitors']}
                    points={daily.map((day) => ({
                        day: day.day,
                        value: day.visitors,
                        note: `${day.views} pages opened`,
                    }))}
                />
            </Panel>

            <div className="grid items-start gap-6 lg:grid-cols-2">
                <Panel title="Pages people open">
                    <Ranking rows={pages} empty="No visits in this period." />
                </Panel>
                <Panel title="Sites they come from">
                    <Ranking
                        rows={referrers}
                        empty="No visits from other sites in this period."
                    />
                </Panel>
                <Panel
                    title="Adverts that brought quote requests"
                    description="From the marketing cookie. End the link in your advert with ?utm_source=google&utm_campaign=dubai-cranes to see it here."
                >
                    <Ranking
                        rows={sources}
                        empty="No quote requests from an advert in this period."
                    />
                </Panel>
                <Panel title="Phone or computer">
                    <Ranking
                        rows={devices.map((row) => ({
                            ...row,
                            label:
                                row.label === 'mobile'
                                    ? 'Phone or tablet'
                                    : 'Computer',
                        }))}
                        empty="No visits in this period."
                    />
                </Panel>
            </div>
        </AdminPage>
    );
}

Visitors.layout = {
    breadcrumbs: [{ title: 'Visitors', href: '/dashboard/visitors' }],
};
