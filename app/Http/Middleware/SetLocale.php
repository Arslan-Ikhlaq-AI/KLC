<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Set the application locale for the public site routes.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $locale = 'en'): Response
    {
        if (in_array($locale, config('klc.locales'), true)) {
            app()->setLocale($locale);
        }

        return $next($request);
    }
}
