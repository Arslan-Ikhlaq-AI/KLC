<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveRentalRequest;
use App\Models\Crane;
use App\Models\Customer;
use App\Models\QuoteRequest;
use App\Models\Rental;
use App\Support\Csv;
use App\Support\RentalReport;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class RentalController extends Controller
{
    private const SHOWN = ['out', 'booked', 'returned'];

    public function index(Request $request): Response
    {
        $words = $request->query('q');
        $search = is_string($words) ? mb_substr(trim($words), 0, 80) : '';
        $show = $request->query('show');
        $show = in_array($show, self::SHOWN, true) ? $show : null;
        $counts = ['all' => $this->matching($search)->count()];

        foreach (self::SHOWN as $state) {
            $counts[$state] = $this->inState($this->matching($search), $state)->count();
        }

        return Inertia::render('rentals/index', [
            'rentals' => $this->inState($this->matching($search), $show)->with(['crane', 'customer'])
                // Cranes that are still away come first.
                ->orderByRaw('returned_on is not null')->latest('starts_on')->latest('id')
                ->paginate(25)->withQueryString(),
            'filters' => ['q' => $search, 'show' => $show],
            'counts' => $counts,
            'today' => Rental::today()->toDateString(),
        ]);
    }

    public function create(Request $request): Response
    {
        return $this->form(null, [
            'crane' => $request->integer('crane') ?: null,
            'customer' => $request->integer('customer') ?: null,
        ], QuoteRequest::query()->find($request->integer('quote')));
    }

    public function store(SaveRentalRequest $request): RedirectResponse
    {
        $this->save(new Rental, $request);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Rental saved.']);

        return to_route('admin.rentals.index');
    }

    public function edit(Rental $rental): Response
    {
        return $this->form($rental->load(['crane', 'customer', 'quoteRequest:id,reference']));
    }

    public function update(SaveRentalRequest $request, Rental $rental): RedirectResponse
    {
        $this->save($rental, $request);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Saved.']);

        return back();
    }

    /** The crane is back. */
    public function giveBack(Request $request, Rental $rental): RedirectResponse
    {
        $rental->fill($request->validate([
            'returned_on' => [
                'required', 'date_format:Y-m-d',
                'after_or_equal:'.$rental->starts_on->toDateString(),
                'before_or_equal:'.Rental::today()->toDateString(),
            ],
        ], [
            'returned_on.after_or_equal' => 'This is before the machine went out.',
            'returned_on.before_or_equal' => 'This day has not come yet.',
        ]));

        if ($clash = SaveRentalRequest::clash($rental, $rental->id)) {
            throw ValidationException::withMessages(['returned_on' => SaveRentalRequest::explain($clash)]);
        }

        $rental->save();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Marked as returned.']);

        return back();
    }

    public function destroy(Rental $rental): RedirectResponse
    {
        $rental->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Rental deleted.']);

        return to_route('admin.rentals.index');
    }

    public function report(Request $request): Response
    {
        $report = new RentalReport($this->month($request));

        return Inertia::render('rentals/report', [
            'month' => $report->from->format('Y-m'),
            'daysInMonth' => $report->from->daysInMonth,
            'today' => Rental::today()->toDateString(),
            'total' => $report->total(),
            'expected' => $report->isCurrent() ? $report->expected() : null,
            'allTime' => $report->allTime(),
            'rows' => $report->rows(),
            'cranes' => $report->cranes(),
            'customers' => $report->customers(),
            'months' => $report->months(),
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $report = new RentalReport($this->month($request));
        $rows = array_map(fn (array $row): array => [
            $row['crane'], $row['number'], $row['customer'], $row['rate'], $row['period'],
            $row['starts_on'], $row['returned_on'] ?? 'still out', $row['days'], $row['total'],
        ], $report->rows());

        return Csv::download("klc-rentals-{$report->from->format('Y-m')}.csv", [
            'Machine', 'Number', 'Customer', 'Price (AED)', 'Per', 'Went out', 'Came back', 'Days this month', 'This month (AED)',
        ], [...$rows, ['Total', '', '', '', '', '', '', array_sum(array_column($report->rows(), 'days')), $report->total()]]);
    }

    /**
     * @param  array{crane: int|null, customer: int|null}|null  $chosen
     */
    private function form(?Rental $rental, ?array $chosen = null, ?QuoteRequest $quote = null): Response
    {
        return Inertia::render('rentals/form', [
            'rental' => $rental,
            'chosen' => $chosen,
            'quote' => $quote,
            'today' => Rental::today()->toDateString(),
            'cranes' => Crane::query()
                ->where(fn (Builder $query) => $query->where('condition', '!=', 'sold')
                    ->when($rental, fn (Builder $query) => $query->orWhere('id', $rental?->crane_id)))
                ->orderBy('tonnes')->orderBy('name')->orderBy('number')
                ->get(['id', 'name', 'number', 'condition', 'daily_rate', 'weekly_rate', 'monthly_rate']),
            'customers' => Customer::query()->orderByRaw("lower(coalesce(nullif(company, ''), name))")
                ->get(['id', 'name', 'company']),
            'months' => $rental ? $this->perMonth($rental) : [],
        ]);
    }

    /**
     * What a rental has earned in each month so far, the latest first.
     *
     * @return list<array{day: string, days: int, total: float}>
     */
    private function perMonth(Rental $rental): array
    {
        $months = [];

        for ($month = $rental->starts_on->startOfMonth(); $month <= Rental::today(); $month = $month->addMonth()) {
            $end = $month->endOfMonth()->startOfDay();

            if (($days = $rental->daysBetween($month, $end)) > 0) {
                $months[] = ['day' => $month->toDateString(), 'days' => $days, 'total' => $rental->earnedBetween($month, $end)];
            }
        }

        return array_reverse($months);
    }

    private function save(Rental $rental, SaveRentalRequest $request): void
    {
        $data = $request->validated();

        DB::transaction(function () use ($rental, $data): void {
            $rental->fill(Arr::except($data, 'new_customer'));

            if (empty($data['customer_id'])) {
                $rental->customer_id = Customer::query()->create($data['new_customer'])->id;
            }

            $rental->save();

            // A request that led to a rental is won.
            if ($rental->wasRecentlyCreated) {
                $rental->quoteRequest?->update(['status' => 'won']);
            }
        });
    }

    /**
     * @return Builder<Rental>
     */
    private function matching(string $search): Builder
    {
        $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';

        return Rental::query()->when($search !== '', fn (Builder $query) => $query->where(
            fn (Builder $query) => $query
                ->whereHas('crane', fn (Builder $crane) => $crane
                    ->whereRaw("(name like ? escape '!' or number like ? escape '!')", [$like, $like]))
                ->orWhereHas('customer', fn (Builder $customer) => $customer
                    ->whereRaw("(name like ? escape '!' or company like ? escape '!')", [$like, $like]))));
    }

    /**
     * @param  Builder<Rental>  $query
     * @return Builder<Rental>
     */
    private function inState(Builder $query, ?string $state): Builder
    {
        $today = Rental::today()->toDateString();

        return match ($state) {
            'out' => $query->whereNull('returned_on')->whereDate('starts_on', '<=', $today),
            'booked' => $query->whereNull('returned_on')->whereDate('starts_on', '>', $today),
            'returned' => $query->whereNotNull('returned_on'),
            default => $query,
        };
    }

    /** The month asked for as "2026-12", or this one. */
    private function month(Request $request): CarbonImmutable
    {
        $month = $request->query('month');

        return is_string($month) && preg_match('/^20\d\d-(0[1-9]|1[0-2])$/', $month) === 1
            ? CarbonImmutable::parse("{$month}-01")
            : Rental::today()->startOfMonth();
    }
}
