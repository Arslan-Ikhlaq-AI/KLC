<?php

namespace App\Http\Controllers;

use App\Models\PageView;
use App\Support\CookieConsent;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Lottery;
use Illuminate\Validation\Rule;

class VisitController extends Controller
{
    /**
     * Counts a page opened by a visitor who allowed statistics cookies.
     * Anyone else, and staff, are not counted.
     */
    public function __invoke(Request $request): Response
    {
        $visitor = CookieConsent::visitor($request);

        if ($visitor === null || $request->user()?->can('manage-site')) {
            return response()->noContent();
        }

        $input = $request->validate([
            'path' => ['required', 'string', 'max:190', 'regex:~^/[a-z0-9/\-]*$~'],
            'locale' => ['required', Rule::in(config('klc.locales'))],
            'referrer' => ['nullable', 'string', 'max:120', 'regex:/^[a-z0-9.\-]+$/'],
        ]);

        $agent = (string) $request->userAgent();

        if (preg_match('/bot|crawl|spider|preview/i', $agent) === 1) {
            return response()->noContent();
        }

        PageView::create([
            ...$input,
            'visitor' => $visitor,
            'day' => now(config('klc.timezone'))->toDateString(),
            'device' => preg_match('/Mobi|Android|iPhone|iPad/i', $agent) === 1 ? 'mobile' : 'desktop',
        ]);

        // Now and then, let go of what is more than 13 months old.
        Lottery::odds(1, 500)
            ->winner(fn () => PageView::query()->where('day', '<', now()->subMonths(13)->toDateString())->delete())
            ->choose();

        return response()->noContent();
    }
}
