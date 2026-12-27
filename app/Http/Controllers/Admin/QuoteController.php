<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuoteRequest;
use App\Models\Rental;
use App\Support\Csv;
use App\Support\QuoteNotifier;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class QuoteController extends Controller
{
    public function index(Request $request): Response
    {
        $perStatus = QuoteRequest::query()->matching($this->search($request))->toBase()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return Inertia::render('quotes/index', [
            'quotes' => $this->filtered($request)->with('rentals:id,quote_request_id,rate,period,starts_on,due_on,returned_on')->paginate(20)->withQueryString(),
            'filters' => ['q' => $this->search($request), 'status' => $this->status($request)],
            'counts' => ['all' => (int) $perStatus->sum(), ...$perStatus->map(fn ($total) => (int) $total)->all()],
            'statuses' => config('klc.quote_statuses'),
        ]);
    }

    public function show(QuoteRequest $quote): Response
    {
        return Inertia::render('quotes/show', [
            'quote' => $quote,
            'rentals' => $quote->rentals()->with(['crane', 'customer'])->latest('starts_on')->get(),
            'statuses' => config('klc.quote_statuses'),
            // The customer's other requests.
            'others' => QuoteRequest::query()
                ->whereRaw('lower(email) = ?', [Str::lower($quote->email)])
                ->whereKeyNot($quote->getKey())
                ->latest()
                ->limit(10)
                ->get(['id', 'reference', 'equipment', 'more_equipment', 'status', 'created_at']),
        ]);
    }

    public function update(Request $request, QuoteRequest $quote): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', 'required', Rule::in(config('klc.quote_statuses'))],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'quoted_rate' => ['sometimes', 'nullable', 'numeric', 'min:1', 'max:99999999', 'decimal:0,2'],
            'quoted_period' => ['nullable', 'required_with:quoted_rate', Rule::in(Rental::PERIODS)],
        ]);

        // A price has gone out, so the request has moved on.
        if (isset($data['quoted_rate']) && in_array($quote->status, ['new', 'contacted'], true)) {
            $data['status'] ??= 'quoted';
        }

        $quote->update($data);
        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $quote->wasChanged('status') ? "{$quote->name} is now marked as {$quote->status}." : 'Saved.',
        ]);

        return back();
    }

    public function destroy(QuoteRequest $quote): RedirectResponse
    {
        $quote->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => "{$quote->reference} deleted."]);

        return to_route('admin.quotes.index');
    }

    /** Sends the request to staff by email again. */
    public function email(QuoteRequest $quote, QuoteNotifier $notifier): RedirectResponse
    {
        Inertia::flash('toast', $notifier->send($quote)
            ? ['type' => 'success', 'message' => 'Email sent.']
            : ['type' => 'error', 'message' => 'The email was not sent.']);

        return back();
    }

    public function export(Request $request): StreamedResponse
    {
        $rows = (function () use ($request) {
            foreach ($this->filtered($request)->lazy(200) as $quote) {
                yield [
                    $quote->reference,
                    $quote->created_at?->setTimezone(config('klc.timezone'))->format('Y-m-d H:i'),
                    $quote->status, $quote->name, $quote->company, $quote->phone, $quote->email,
                    $quote->machines(), $quote->duration, $quote->start_date?->toDateString(),
                    $quote->emirate, $quote->site_location, $quote->load_tonnes,
                    $quote->with_operator ? 'yes' : 'no', $quote->message, $quote->source, $quote->quoted_rate, $quote->quoted_period, $quote->notes,
                ];
            }
        })();

        return Csv::download('klc-quote-requests-'.now()->format('Y-m-d').'.csv', [
            'Reference', 'Received (Dubai)', 'Status', 'Name', 'Company', 'Phone', 'Email', 'Machines', 'Hire term',
            'Start date', 'Emirate', 'Site', 'Load (t)', 'Operator', 'Message', 'Came from', 'Quoted (AED)', 'Quoted per', 'Notes',
        ], $rows);
    }

    /**
     * @return Builder<QuoteRequest>
     */
    private function filtered(Request $request): Builder
    {
        $status = $this->status($request);

        return QuoteRequest::query()
            ->matching($this->search($request))
            ->when($status, fn (Builder $query) => $query->where('status', $status))
            ->latest()
            ->latest('id');
    }

    private function search(Request $request): string
    {
        $words = $request->query('q');

        return is_string($words) ? mb_substr(trim($words), 0, 80) : '';
    }

    private function status(Request $request): ?string
    {
        $status = $request->query('status');

        return in_array($status, config('klc.quote_statuses'), true) ? $status : null;
    }
}
