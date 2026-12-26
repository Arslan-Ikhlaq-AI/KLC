<?php

namespace App\Support;

use Illuminate\Http\Request;

/**
 * The visitor's answer to the cookie notice, as the server reads it. The
 * notice keeps it in the klc_cookies cookie as "p1.s0.m1": a letter for
 * each kind of cookie asked about, 1 for yes. No answer means no.
 *
 * The browser side is resources/js/site/consent.ts.
 */
class CookieConsent
{
    public const CATEGORIES = ['preferences', 'statistics', 'marketing'];

    /** Written by the browser, so Laravel must not expect them encrypted. */
    public const COOKIES = ['klc_cookies', 'klc_lang', 'klc_visitor', 'klc_source'];

    public static function allows(Request $request, string $category): bool
    {
        // The category must still be switched on in the admin.
        if (! in_array($category, app(SiteSettings::class)->cookies()['categories'], true)) {
            return false;
        }

        $answer = $request->cookies->get('klc_cookies');

        return is_string($answer) && in_array($category[0].'1', explode('.', $answer), true);
    }

    /** The random number of a visitor who allowed statistics. */
    public static function visitor(Request $request): ?string
    {
        $id = $request->cookies->get('klc_visitor');

        return self::allows($request, 'statistics') && is_string($id) && preg_match('/^[a-f0-9]{32}$/', $id) === 1 ? $id : null;
    }

    /** The campaign that brought a visitor who allowed marketing. */
    public static function source(Request $request): ?string
    {
        $source = $request->cookies->get('klc_source');

        if (! is_string($source) || ! self::allows($request, 'marketing')) {
            return null;
        }

        $source = trim((string) preg_replace('/[^\pL\pN _.\-\/]/u', '', mb_substr($source, 0, 180)));

        return $source === '' ? null : $source;
    }

    /** Whether a visitor opening the English front page prefers Arabic. */
    public static function prefersArabic(Request $request): bool
    {
        return $request->cookies->get('klc_lang') === 'ar' && self::allows($request, 'preferences');
    }
}
