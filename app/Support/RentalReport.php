<?php

namespace App\Support;

use App\Models\Crane;
use App\Models\Rental;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;

/**
 * What the cranes earned in a month, and in the months around it.
 */
class RentalReport
{
    public readonly CarbonImmutable $from;

    public readonly CarbonImmutable $to;

    /** @var Collection<int, Rental> */
    private Collection $rentals;

    public function __construct(CarbonImmutable $month)
    {
        $this->from = $month->startOfMonth();
        $this->to = $month->endOfMonth()->startOfDay();
        $this->rentals = Rental::query()->with(['crane', 'customer'])->orderBy('starts_on')->orderBy('id')->get();
    }

    public function isCurrent(): bool
    {
        return $this->from->isSameMonth(Rental::today());
    }

    public function total(): float
    {
        return $this->sum($this->from, $this->to);
    }

    /** This month's total by its last day, if nothing comes back early. */
    public function expected(): float
    {
        return $this->sum($this->from, $this->to, true);
    }

    public function allTime(): float
    {
        return round($this->rentals->sum('total'), 2);
    }

    /**
     * Each rental that was out in the month.
     *
     * @return list<array<string, mixed>>
     */
    public function rows(): array
    {
        return array_values($this->rentals
            ->filter(fn (Rental $rental) => $rental->daysBetween($this->from, $this->to) > 0)
            ->map(fn (Rental $rental) => [
                'id' => $rental->id,
                'crane' => $rental->crane->name,
                'number' => $rental->crane->number,
                'customer' => $rental->customer->label(),
                'rate' => $rental->rate,
                'period' => $rental->period,
                'starts_on' => $rental->starts_on->toDateString(),
                'returned_on' => $rental->returned_on?->toDateString(),
                'state' => $rental->state,
                'days' => $rental->daysBetween($this->from, $this->to),
                'total' => $rental->earnedBetween($this->from, $this->to),
            ])->all());
    }

    /**
     * Every crane with the days of the month it was out.
     *
     * @return list<array<string, mixed>>
     */
    public function cranes(): array
    {
        $perCrane = $this->rentals->groupBy('crane_id');
        $rows = [];

        foreach (Crane::query()->orderBy('tonnes')->orderBy('name')->orderBy('number')->get() as $crane) {
            $spans = [];
            $days = 0;
            $total = 0.0;

            foreach ($perCrane->get($crane->id, []) as $rental) {
                $length = $rental->daysBetween($this->from, $this->to);

                if ($length === 0) {
                    continue;
                }

                $spans[] = [
                    'id' => $rental->id,
                    'customer' => $rental->customer->label(),
                    'first' => $rental->starts_on->max($this->from)->day,
                    'days' => $length,
                    'total' => $amount = $rental->earnedBetween($this->from, $this->to),
                ];
                $days += $length;
                $total += $amount;
            }

            if ($days > 0 || $crane->condition !== 'sold') {
                $rows[] = [
                    'id' => $crane->id, 'name' => $crane->name, 'number' => $crane->number,
                    'days' => $days, 'total' => round($total, 2), 'spans' => $spans,
                ];
            }
        }

        return $rows;
    }

    /**
     * What each customer's cranes earned in the month, the most first.
     *
     * @return list<array{label: string, total: float}>
     */
    public function customers(): array
    {
        return array_values($this->rentals->groupBy('customer_id')
            ->map(fn (Collection $rentals) => [
                'label' => $rentals->firstOrFail()->customer->label(),
                'total' => round($rentals->sum(fn (Rental $rental) => $rental->earnedBetween($this->from, $this->to)), 2),
            ])
            ->filter(fn (array $row) => $row['total'] > 0)
            ->sortByDesc('total')
            ->all());
    }

    /**
     * The twelve months that end with this one.
     *
     * @return list<array{day: string, total: float}>
     */
    public function months(): array
    {
        $last = Rental::today()->startOfMonth();

        return array_map(function (int $ago) use ($last): array {
            $month = $last->subMonths($ago);

            return ['day' => $month->toDateString(), 'total' => $this->sum($month, $month->endOfMonth()->startOfDay())];
        }, range(11, 0));
    }

    private function sum(CarbonImmutable $from, CarbonImmutable $to, bool $expected = false): float
    {
        return round($this->rentals->sum(fn (Rental $rental) => $rental->earnedBetween($from, $to, $expected)), 2);
    }
}
