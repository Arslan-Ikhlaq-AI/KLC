<?php

namespace App\Support;

use App\Models\PageView;
use App\Models\QuoteRequest;
use Illuminate\Database\Eloquent\Builder;

/** What the admin shows about visits over the last so many days. */
class VisitStats
{
    private string $from;

    public function __construct(private int $days)
    {
        $this->from = now(config('klc.timezone'))->subDays($days - 1)->toDateString();
    }

    /**
     * Visitors and pages for every day, the quiet ones included.
     *
     * @return list<array{day: string, visitors: int, views: int}>
     */
    public function daily(): array
    {
        $found = $this->views()->toBase()
            ->selectRaw('day, count(distinct visitor) as visitors, count(*) as views')
            ->groupBy('day')
            ->get()
            // Some databases give the day back with a time on it.
            ->keyBy(fn (object $row) => substr((string) $row->day, 0, 10));

        $start = now(config('klc.timezone'))->subDays($this->days - 1);

        return array_map(function (int $offset) use ($found, $start): array {
            $day = $start->addDays($offset)->toDateString();

            return [
                'day' => $day,
                'visitors' => (int) ($found[$day]->visitors ?? 0),
                'views' => (int) ($found[$day]->views ?? 0),
            ];
        }, range(0, $this->days - 1));
    }

    /**
     * @return array{visitors: int, views: int, quotes: int}
     */
    public function totals(): array
    {
        return [
            'visitors' => $this->views()->toBase()->distinct()->count('visitor'),
            'views' => $this->views()->count(),
            'quotes' => $this->quotes()->count(),
        ];
    }

    /**
     * The commonest values of a column, by visitors.
     *
     * @return list<array{label: string, total: int}>
     */
    public function top(string $column, int $limit = 8): array
    {
        return array_values($this->views()->toBase()
            ->whereNotNull($column)
            ->select("{$column} as label")
            ->selectRaw('count(distinct visitor) as total')
            ->groupBy($column)
            ->orderByDesc('total')
            ->orderBy($column)
            ->limit($limit)
            ->get()
            ->map(fn (object $row): array => ['label' => (string) $row->label, 'total' => (int) $row->total])
            ->all());
    }

    /**
     * The campaigns that brought quote requests.
     *
     * @return list<array{label: string, total: int}>
     */
    public function sources(): array
    {
        return array_values($this->quotes()->toBase()
            ->whereNotNull('source')
            ->selectRaw('source as label, count(*) as total')
            ->groupBy('source')
            ->orderByDesc('total')
            ->limit(8)
            ->get()
            ->map(fn (object $row): array => ['label' => (string) $row->label, 'total' => (int) $row->total])
            ->all());
    }

    /**
     * @return Builder<PageView>
     */
    private function views(): Builder
    {
        return PageView::query()->where('day', '>=', $this->from);
    }

    /**
     * @return Builder<QuoteRequest>
     */
    private function quotes(): Builder
    {
        return QuoteRequest::query()->where(
            'created_at', '>=', now(config('klc.timezone'))->subDays($this->days - 1)->startOfDay()->utc(),
        );
    }
}
