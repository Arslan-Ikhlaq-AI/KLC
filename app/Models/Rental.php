<?php

namespace App\Models;

use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * One crane, out with one customer, at one price.
 *
 * What it has earned is counted a day at a time, from the first day out to
 * the day it came back, both included. A crane still out counts up to today.
 * A weekly price is shared over seven days. A monthly price buys a month from
 * the day it went out (15 January to 14 February), and part of a month is
 * charged by the day.
 *
 * @property int $id
 * @property int $crane_id
 * @property int $customer_id
 * @property int|null $quote_request_id
 * @property float $rate
 * @property string $period
 * @property CarbonImmutable $starts_on
 * @property CarbonImmutable|null $due_on
 * @property CarbonImmutable|null $returned_on
 * @property string|null $site
 * @property string|null $notes
 * @property bool $is_sample
 * @property-read string $state
 * @property-read int $days
 * @property-read float $total
 * @property-read float|null $planned
 * @property-read Crane $crane
 * @property-read Customer $customer
 */
class Rental extends Model
{
    public const PERIODS = ['daily', 'weekly', 'monthly'];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'crane_id', 'customer_id', 'quote_request_id', 'rate', 'period', 'starts_on', 'due_on', 'returned_on', 'site', 'notes', 'is_sample',
    ];

    /**
     * @var list<string>
     */
    protected $appends = ['state', 'days', 'total', 'planned'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'rate' => 'float',
            'starts_on' => 'immutable_date:Y-m-d',
            'due_on' => 'immutable_date:Y-m-d',
            'returned_on' => 'immutable_date:Y-m-d',
            'is_sample' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<Crane, $this>
     */
    public function crane(): BelongsTo
    {
        return $this->belongsTo(Crane::class);
    }

    /**
     * @return BelongsTo<Customer, $this>
     */
    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * The request it came from.
     *
     * @return BelongsTo<QuoteRequest, $this>
     */
    public function quoteRequest(): BelongsTo
    {
        return $this->belongsTo(QuoteRequest::class);
    }

    /** The date in Dubai, as the plain date the columns hold. */
    public static function today(): CarbonImmutable
    {
        return CarbonImmutable::parse(now(config('klc.timezone'))->toDateString());
    }

    /**
     * @return Attribute<string, never>
     */
    protected function state(): Attribute
    {
        return Attribute::get(fn (): string => match (true) {
            $this->returned_on !== null => 'returned',
            $this->starts_on > self::today() => 'booked',
            $this->due_on !== null && $this->due_on < self::today() => 'late',
            default => 'out',
        });
    }

    /**
     * @return Attribute<int, never>
     */
    protected function days(): Attribute
    {
        return Attribute::get(fn (): int => $this->daysBetween($this->starts_on, self::today()));
    }

    /**
     * @return Attribute<float, never>
     */
    protected function total(): Attribute
    {
        return Attribute::get(fn (): float => $this->earnedBetween($this->starts_on, self::today()));
    }

    /**
     * What it comes to if the crane is back on the day it is due.
     *
     * @return Attribute<float|null, never>
     */
    protected function planned(): Attribute
    {
        return Attribute::get(fn (): ?float => $this->returned_on === null && $this->due_on !== null && $this->due_on >= self::today()
            ? $this->earnedBetween($this->starts_on, $this->due_on, true)
            : null);
    }

    /** Days out between two dates, both included. */
    public function daysBetween(CarbonImmutable $from, CarbonImmutable $to, bool $expected = false): int
    {
        $first = $from->max($this->starts_on);
        $last = $this->lastDay($to, $expected);

        return $last < $first ? 0 : (int) $first->diffInDays($last) + 1;
    }

    /**
     * What it earns between two dates, both included. With $expected, a
     * crane that is out or booked is counted on past today, to the day it
     * is due back.
     */
    public function earnedBetween(CarbonImmutable $from, CarbonImmutable $to, bool $expected = false): float
    {
        $last = $this->lastDay($to, $expected);

        // The difference of two running totals, so that the months of a
        // rental always add up to the whole of it.
        return $last < $from ? 0.0 : round($this->earnedBy($last) - $this->earnedBy($from->subDay()), 2);
    }

    /** The last day the crane is taken: null when no return is planned. */
    public function takenUntil(): ?CarbonImmutable
    {
        return $this->returned_on ?? $this->due_on?->max(self::today());
    }

    private function lastDay(CarbonImmutable $to, bool $expected): CarbonImmutable
    {
        $end = $expected
            ? $this->takenUntil() ?? $to
            : $this->returned_on ?? self::today();

        return $end->min($to);
    }

    /** The running total at the end of a day. */
    private function earnedBy(CarbonImmutable $day): float
    {
        if ($day < $this->starts_on) {
            return 0.0;
        }

        $days = (int) $this->starts_on->diffInDays($day) + 1;

        return round(match ($this->period) {
            'daily' => $this->rate * $days,
            'weekly' => $this->rate * $days / 7,
            default => $this->rate * $this->monthsBy($day->addDay()),
        }, 2);
    }

    /** Months from the first day to the start of another, with the part of the last one. */
    private function monthsBy(CarbonImmutable $day): float
    {
        $months = 0;

        while ($this->starts_on->addMonthsNoOverflow($months + 1) <= $day) {
            $months++;
        }

        $from = $this->starts_on->addMonthsNoOverflow($months);
        $length = $from->diffInDays($this->starts_on->addMonthsNoOverflow($months + 1));

        return $months + $from->diffInDays($day) / $length;
    }
}
