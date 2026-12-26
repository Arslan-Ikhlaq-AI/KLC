<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreQuoteRequest;
use App\Models\QuoteRequest;
use App\Support\CookieConsent;
use App\Support\QuoteNotifier;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Str;

class QuoteRequestController extends Controller
{
    /**
     * Store a quote request sent from the public site.
     */
    public function store(StoreQuoteRequest $request): RedirectResponse
    {
        $reference = 'KLC-'.now()->format('ymd').'-'.Str::upper(Str::random(5));

        // Bots fill the hidden "website" field. Answer as if it worked, store nothing.
        if ($request->filled('website')) {
            return back()->with('quote_reference', $reference);
        }

        $quote = QuoteRequest::create([
            ...$request->safe()->except('website'),
            'reference' => $reference,
            'locale' => app()->getLocale(),
            'source' => CookieConsent::source($request),
        ]);

        // Sent once the visitor has their answer: a slow mail server must not
        // keep them waiting, and a mail failure must not lose the lead.
        defer(fn () => app(QuoteNotifier::class)->send($quote));

        return back()->with('quote_reference', $quote->reference);
    }
}
