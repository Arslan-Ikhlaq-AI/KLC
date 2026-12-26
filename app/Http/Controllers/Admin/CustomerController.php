<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\QuoteRequest;
use App\Support\DemoData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CustomerController extends Controller
{
    public function index(Request $request): Response
    {
        $words = $request->query('q');
        $search = is_string($words) ? mb_substr(trim($words), 0, 80) : '';

        return Inertia::render('customers/index', [
            'customers' => Customer::query()->matching($search)->with('rentals')
                ->latest('id')->paginate(25)->withQueryString()
                ->through(fn (Customer $customer): array => [
                    ...$customer->withoutRelations()->toArray(),
                    'out' => $customer->rentals->whereIn('state', ['out', 'late'])->count(),
                    'rentals' => $customer->rentals->count(),
                    'total' => round($customer->rentals->sum('total'), 2),
                ]),
            'filters' => ['q' => $search],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('customers/form', ['customer' => null, 'rentals' => []]);
    }

    public function store(Request $request): RedirectResponse
    {
        Customer::query()->create($this->validated($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer added.']);

        return to_route('admin.customers.index');
    }

    /** Takes the person behind a quote request on as a customer, once. */
    public function fromQuote(QuoteRequest $quote): RedirectResponse
    {
        $customer = Customer::query()->whereRaw('lower(email) = ?', [Str::lower($quote->email)])->first()
            ?? Customer::query()->create([
                'name' => $quote->name,
                'company' => $quote->company,
                'phone' => $quote->phone,
                'email' => $quote->email,
                'is_sample' => Str::startsWith($quote->reference, DemoData::REFERENCE),
            ]);

        return to_route('admin.rentals.create', ['customer' => $customer->id, 'quote' => $quote->id]);
    }

    public function edit(Customer $customer): Response
    {
        return Inertia::render('customers/form', [
            'customer' => $customer,
            'rentals' => $customer->rentals()->with(['crane', 'customer'])->latest('starts_on')->latest('id')->get(),
        ]);
    }

    public function update(Request $request, Customer $customer): RedirectResponse
    {
        $customer->update($this->validated($request));
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Saved.']);

        return to_route('admin.customers.index');
    }

    public function destroy(Customer $customer): RedirectResponse
    {
        if ($customer->rentals()->exists()) {
            Inertia::flash('toast', ['type' => 'error', 'message' => 'This customer has rentals, so they are kept.']);

            return back();
        }

        $customer->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Customer deleted.']);

        return to_route('admin.customers.index');
    }

    /**
     * @return array<string, mixed>
     */
    private function validated(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'company' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'email', 'max:190'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);
    }
}
