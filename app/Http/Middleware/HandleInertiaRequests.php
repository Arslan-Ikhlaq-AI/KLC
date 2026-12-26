<?php

namespace App\Http\Middleware;

use App\Models\QuoteRequest;
use App\Support\SiteSettings;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
                'isAdmin' => fn () => (bool) $request->user()?->can('manage-site'),
                // Shown beside "Quote requests" in the admin's menu.
                'newQuotes' => fn () => $request->user()?->can('manage-site')
                    ? QuoteRequest::query()->where('status', 'new')->count()
                    : 0,
            ],
            'cookies' => fn () => app(SiteSettings::class)->cookies(),
            'locale' => fn () => app()->getLocale(),
            'company' => fn () => [
                'name' => config('klc.company.name'),
                'phone' => config('klc.company.phone'),
                'whatsapp' => config('klc.company.whatsapp'),
                'email' => config('klc.company.email'),
                'address' => config('klc.company.address.'.app()->getLocale(), config('klc.company.address.en')),
                'social' => (object) config('klc.company.social', []),
            ],
            'quoteReference' => fn () => $request->session()->get('quote_reference'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
