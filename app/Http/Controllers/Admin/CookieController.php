<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\CookieConsent;
use App\Support\SiteSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CookieController extends Controller
{
    public function edit(SiteSettings $settings): Response
    {
        return Inertia::render('cookies/index', ['settings' => $settings->cookies()]);
    }

    public function update(Request $request, SiteSettings $settings): RedirectResponse
    {
        $input = $request->validate([
            'banner' => ['required', 'boolean'],
            'categories' => ['present', 'array'],
            'categories.*' => [Rule::in(CookieConsent::CATEGORIES)],
            'analyticsId' => ['nullable', 'string', 'regex:/^G-[A-Z0-9]{4,20}$/'],
        ], ['analyticsId.regex' => 'A measurement ID looks like G-ABC123DEF4.']);

        $settings->put([
            'cookie_banner' => $request->boolean('banner') ? '1' : '0',
            ...collect(CookieConsent::CATEGORIES)->mapWithKeys(fn (string $category) => [
                "cookie_{$category}" => in_array($category, $input['categories'], true) ? '1' : '0',
            ])->all(),
            'analytics_id' => $input['analyticsId'] ?? null,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Cookie settings saved.']);

        return back();
    }
}
