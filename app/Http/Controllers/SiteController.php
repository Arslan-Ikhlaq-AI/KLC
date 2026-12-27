<?php

namespace App\Http\Controllers;

use App\Support\CookieConsent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function home(Request $request): Response|RedirectResponse
    {
        // A visitor who read the site in Arabic last time, and lets it
        // remember that, comes back to Arabic. Links within the site,
        // "English" among them, are followed as they are.
        if (
            app()->getLocale() === 'en'
            && ! $request->header('X-Inertia')
            && parse_url((string) $request->headers->get('referer'), PHP_URL_HOST) !== $request->getHost()
            && CookieConsent::prefersArabic($request)
        ) {
            return redirect()->route('ar.home', $request->query());
        }

        return Inertia::render('site/home');
    }

    public function fleet(): Response
    {
        return Inertia::render('site/fleet');
    }

    public function fleetShow(string $category): Response
    {
        return Inertia::render('site/fleet-show', [
            'category' => $category,
        ]);
    }

    public function leasing(): Response
    {
        return Inertia::render('site/leasing');
    }

    public function portfolio(): Response
    {
        return Inertia::render('site/portfolio');
    }

    public function contact(): Response
    {
        return Inertia::render('site/contact');
    }

    public function cookies(): Response
    {
        return Inertia::render('site/cookies', [
            'sessionCookie' => config('session.cookie'),
            'sessionMinutes' => (int) config('session.lifetime'),
        ]);
    }

    public function quote(Request $request): Response
    {
        // One machine or several, as "excavators,dump-trucks".
        $equipment = $request->query('equipment');
        $equipment = array_values(array_intersect(
            [...config('klc.fleet'), 'not-sure'],
            is_string($equipment) ? explode(',', $equipment) : [],
        ));
        $load = $request->query('load');
        $emirate = $request->query('emirate');
        $duration = $request->query('duration');
        $size = $request->query('size');

        return Inertia::render('site/quote', [
            'equipment' => $equipment,
            'load' => is_numeric($load) && $load > 0 && $load <= 5000 ? (float) $load : null,
            'emirate' => in_array($emirate, config('klc.emirates'), true) ? $emirate : null,
            'duration' => in_array($duration, config('klc.durations'), true) ? $duration : null,
            'size' => is_numeric($size) && in_array((int) $size, config('klc.crane_sizes'), true) ? (int) $size : null,
        ]);
    }
}
