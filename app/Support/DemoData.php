<?php

namespace App\Support;

use App\Models\Crane;
use App\Models\Customer;
use App\Models\PageView;
use App\Models\QuoteRequest;
use App\Models\Rental;
use Illuminate\Database\Eloquent\Builder;

/**
 * The made-up quote requests, visits and rentals that fill the admin before there
 * are real ones. They carry a mark, so they can be removed on their own.
 */
class DemoData
{
    public const REFERENCE = 'DEMO-';

    public const VISITOR = 'demo-';

    public static function exists(): bool
    {
        return self::quotes()->exists() || self::views()->exists()
            || Rental::query()->where('is_sample', true)->exists()
            || self::unused(Crane::class)->exists()
            || self::unused(Customer::class)->exists();
    }

    public static function clear(): void
    {
        self::quotes()->delete();
        self::views()->delete();
        self::clearRentals();
    }

    /** A sample crane or customer that a real rental uses is kept. */
    public static function clearRentals(): void
    {
        Rental::query()->where('is_sample', true)->delete();
        self::unused(Crane::class)->delete();
        self::unused(Customer::class)->delete();
    }

    /**
     * Sample cranes or customers that no real rental uses.
     *
     * @param  class-string<Crane>|class-string<Customer>  $model
     * @return Builder<Crane>|Builder<Customer>
     */
    private static function unused(string $model): Builder
    {
        return $model::query()->where('is_sample', true)
            ->whereDoesntHave('rentals', fn (Builder $query) => $query->where('is_sample', false));
    }

    /**
     * @return Builder<QuoteRequest>
     */
    private static function quotes(): Builder
    {
        return QuoteRequest::query()->where('reference', 'like', self::REFERENCE.'%');
    }

    /**
     * @return Builder<PageView>
     */
    private static function views(): Builder
    {
        return PageView::query()->where('visitor', 'like', self::VISITOR.'%');
    }
}
