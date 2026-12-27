<?php

/*
|--------------------------------------------------------------------------
| KLC site configuration
|--------------------------------------------------------------------------
|
| The contact details under "company" are KLC's own; a KLC_* value in .env
| takes their place. The social links are still placeholders.
|
*/

return [

    'company' => [
        'name' => env('KLC_NAME', 'KLC'),
        'phone' => env('KLC_PHONE', '+971558602047'),
        'whatsapp' => env('KLC_WHATSAPP', '971558602047'),
        'email' => env('KLC_EMAIL', 'info@kliftline.com'),
        'address' => [
            'en' => env('KLC_ADDRESS_EN', 'Al Qusais Industrial Area 1, Dubai, United Arab Emirates'),
            'ar' => env('KLC_ADDRESS_AR', 'منطقة القصيص الصناعية 1، دبي، الإمارات العربية المتحدة'),
        ],
        // Social profiles, shown as icons in the footer in this order. Each
        // points at the network's front page until the real profile link is
        // set; an empty value in .env hides that icon.
        'social' => array_filter([
            'linkedin' => env('KLC_LINKEDIN', 'https://www.linkedin.com/'),
            'instagram' => env('KLC_INSTAGRAM', 'https://www.instagram.com/'),
            'facebook' => env('KLC_FACEBOOK', 'https://www.facebook.com/'),
            'youtube' => env('KLC_YOUTUBE', 'https://www.youtube.com/'),
        ]),
    ],

    // Where new quote requests are emailed until an address is set on the
    // admin's Email page. Leave empty to only store them.
    'quote_recipient' => env('KLC_QUOTE_EMAIL'),

    // Comma-separated list of account emails allowed into the admin, besides
    // the accounts made with `php artisan klc:admin`.
    'admin_emails' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('KLC_ADMIN_EMAILS', '')),
    ))),

    // The account `php artisan db:seed` makes for the admin.
    'admin' => [
        'email' => env('KLC_ADMIN_EMAIL'),
        'password' => env('KLC_ADMIN_PASSWORD'),
    ],

    'locales' => ['en', 'ar'],

    // Fleet category slugs. Copy for each one lives in resources/js/site/content.
    'fleet' => [
        'mobile-cranes',
        'rough-terrain-cranes',
        'crawler-cranes',
        'excavators',
        'bulldozers',
        'wheel-loaders-graders',
        'backhoe-loaders',
        'road-rollers',
        'forklifts',
        'skid-steer-loaders',
        'telehandlers',
        'boom-scissor-lifts',
        'boom-trucks',
        'dump-trucks',
        'low-bed-trailers',
        'water-tankers',
    ],

    // Crane sizes on hire, in tonnes: the home page's "Mobile cranes"
    // section. Copy for each one is in resources/js/site/content/cranes.ts.
    'crane_sizes' => [50, 75, 100, 150, 200, 250, 300, 500, 1000],

    'emirates' => [
        'abu-dhabi',
        'dubai',
        'sharjah',
        'ajman',
        'umm-al-quwain',
        'ras-al-khaimah',
        'fujairah',
    ],

    // Where a quote request stands, as staff set it in the admin.
    'quote_statuses' => ['new', 'contacted', 'quoted', 'won', 'lost'],

    // Dates are typed and shown in this time zone, and stored in UTC.
    'timezone' => 'Asia/Dubai',

    'durations' => ['daily', 'weekly', 'monthly', 'long-term'],

    // News and blog (the posts table). The names shown for each type and
    // topic are in resources/js/site/content/blog.ts.
    'posts' => [
        'types' => ['news', 'blog'],
        'topics' => [
            'lift-planning',
            'transport',
            'site-setup',
            'safety',
            'fleet',
            'company',
        ],
        // Posts on a page of the listing, after the one that leads it.
        'per_page' => 9,
    ],

];
