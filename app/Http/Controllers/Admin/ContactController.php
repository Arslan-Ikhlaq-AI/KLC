<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\QuoteRequest;
use App\Support\Csv;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

/**
 * Everyone who has asked for a quote, once each by email address, with the
 * details from their latest request.
 */
class ContactController extends Controller
{
    public function index(Request $request): Response
    {
        $search = $this->search($request);

        return Inertia::render('contacts/index', [
            'contacts' => $this->contacts($search)->paginate(25)->withQueryString(),
            'filters' => ['q' => $search],
        ]);
    }

    public function export(Request $request): StreamedResponse
    {
        $rows = (function () use ($request) {
            foreach ($this->contacts($this->search($request))->lazy(200) as $contact) {
                yield [
                    $contact->name, $contact->company, $contact->phone, $contact->email, $contact->emirate,
                    $contact->getAttribute('requests'),
                    $contact->created_at?->setTimezone(config('klc.timezone'))->format('Y-m-d H:i'),
                ];
            }
        })();

        return Csv::download('klc-contacts-'.now()->format('Y-m-d').'.csv', [
            'Name', 'Company', 'Phone', 'Email', 'Emirate', 'Requests', 'Last request (Dubai)',
        ], $rows);
    }

    /**
     * @return Builder<QuoteRequest>
     */
    private function contacts(string $search): Builder
    {
        $people = QuoteRequest::query()
            ->selectRaw('max(id) as latest_id, count(*) as requests')
            ->groupByRaw('lower(email)');

        return QuoteRequest::query()
            ->joinSub($people, 'people', 'people.latest_id', '=', 'quote_requests.id')
            ->select(['quote_requests.id', 'name', 'company', 'phone', 'email', 'emirate', 'created_at', 'people.requests'])
            ->matching($search)
            ->orderByDesc('quote_requests.id');
    }

    private function search(Request $request): string
    {
        $words = $request->query('q');

        return is_string($words) ? mb_substr(trim($words), 0, 80) : '';
    }
}
