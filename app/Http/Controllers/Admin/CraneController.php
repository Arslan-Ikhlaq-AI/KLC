<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use App\Models\Rental;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CraneController extends Controller
{
    public function index(): Response
    {
        $today = Rental::today();

        return Inertia::render('cranes/index', [
            'cranes' => Crane::query()->with('rentals.customer')
                ->orderByRaw("condition = 'sold'")->orderBy('tonnes')->orderBy('name')->orderBy('number')
                ->get()
                ->map(function (Crane $crane) use ($today): array {
                    $now = $crane->rentals->first(fn (Rental $rental) => in_array($rental->state, ['out', 'late'], true));

                    return [
                        ...$crane->withoutRelations()->toArray(),
                        'state' => $now->state ?? ($crane->condition === 'ready' ? 'free' : $crane->condition),
                        'rental' => $now ? [
                            'id' => $now->id,
                            'customer' => $now->customer->label(),
                            'due_on' => $now->due_on?->toDateString(),
                        ] : null,
                        'month' => round($crane->rentals->sum(
                            fn (Rental $rental) => $rental->earnedBetween($today->startOfMonth(), $today)), 2),
                        'total' => round($crane->rentals->sum('total'), 2),
                    ];
                }),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('cranes/form', ['crane' => null, 'rentals' => [], 'categories' => config('klc.fleet')]);
    }

    public function store(Request $request): RedirectResponse
    {
        Crane::query()->create($this->validated($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Machine added.']);

        return to_route('admin.cranes.index');
    }

    public function edit(Crane $crane): Response
    {
        return Inertia::render('cranes/form', [
            'crane' => $crane,
            'categories' => config('klc.fleet'),
            'rentals' => $crane->rentals()->with(['crane', 'customer'])->latest('starts_on')->latest('id')->get(),
        ]);
    }

    public function update(Request $request, Crane $crane): RedirectResponse
    {
        $crane->update($this->validated($request, $crane));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Saved.']);

        return to_route('admin.cranes.index');
    }

    public function destroy(Crane $crane): RedirectResponse
    {
        // Its rentals are part of the monthly totals.
        if ($crane->rentals()->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'This machine has rentals, so it is kept. Mark it as sold instead.']);

            return back();
        }

        $crane->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Machine deleted.']);

        return to_route('admin.cranes.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request, ?Crane $crane = null): array
    {
        $price = ['nullable', 'numeric', 'min:1', 'max:99999999', 'decimal:0,2'];

        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'category' => ['sometimes', 'required', Rule::in(config('klc.fleet'))],
            'number' => ['nullable', 'string', 'max:60', Rule::unique('cranes')->ignore($crane)],
            'tonnes' => ['nullable', 'integer', 'min:1', 'max:5000'],
            'daily_rate' => $price,
            'weekly_rate' => $price,
            'monthly_rate' => $price,
            'condition' => ['required', Rule::in(Crane::CONDITIONS)],
            'notes' => ['nullable', 'string', 'max:5000'],
        ], ['number.unique' => 'Another machine already has this number.']);
    }
}
