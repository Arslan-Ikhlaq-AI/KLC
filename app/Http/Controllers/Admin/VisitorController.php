<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\SiteSettings;
use App\Support\VisitStats;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VisitorController extends Controller
{
    public function __invoke(Request $request, SiteSettings $settings): Response
    {
        $days = (int) $request->query('days', '30');
        $days = in_array($days, [7, 30, 90], true) ? $days : 30;
        $stats = new VisitStats($days);

        return Inertia::render('visitors/index', [
            'days' => $days,
            'totals' => $stats->totals(),
            'daily' => $stats->daily(),
            'pages' => $stats->top('path'),
            'referrers' => $stats->top('referrer'),
            'devices' => $stats->top('device'),
            'sources' => $stats->sources(),
            'counting' => in_array('statistics', $settings->cookies()['categories'], true),
        ]);
    }
}
