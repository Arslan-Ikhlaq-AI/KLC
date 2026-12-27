<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Crane;
use App\Models\Post;
use App\Models\QuoteRequest;
use App\Models\Rental;
use App\Support\DemoData;
use App\Support\RentalReport;
use App\Support\SiteSettings;
use App\Support\VisitStats;
use Carbon\CarbonInterface;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * What needs attention. An account that is not an admin gets the page
     * without any figures.
     */
    public function __invoke(Request $request, SiteSettings $settings): Response
    {
        if (! $request->user()?->can('manage-site')) {
            return Inertia::render('dashboard', ['summary' => null]);
        }

        $month = now(config('klc.timezone'))->startOfMonth()->utc();

        return Inertia::render('dashboard', [
            'summary' => [
                'pipeline' => QuoteRequest::query()->toBase()
                    ->selectRaw('status, count(*) as total')->groupBy('status')->pluck('total', 'status'),
                'rentals' => $this->rentals(),
                'weeks' => $this->weeks(),
                'visits' => (new VisitStats(30))->daily(),
                'visitors' => (new VisitStats(30))->totals()['visitors'],
                'hasSamples' => DemoData::exists(),
                'monthQuotes' => QuoteRequest::query()->where('created_at', '>=', $month)->count(),
                'contacts' => QuoteRequest::query()->toBase()->selectRaw('count(distinct lower(email)) as total')->value('total'),
                'livePosts' => Post::query()->published()->count(),
                'draftPosts' => Post::query()->where('status', 'draft')->count(),
                'recent' => QuoteRequest::query()->latest()->latest('id')->limit(6)
                    ->get(['id', 'reference', 'name', 'company', 'equipment', 'more_equipment', 'emirate', 'status', 'created_at']),
                'canSendMail' => $settings->canSendMail(),
                'recipients' => $settings->recipients(),
                'notEmailed' => QuoteRequest::query()->whereNull('emailed_at')->whereNotNull('email_error')->count(),
            ],
        ]);
    }

    /**
     * This month's rentals so far, and the cranes that are out now.
     *
     * @return array<string, mixed>
     */
    private function rentals(): array
    {
        $out = Rental::query()->with(['crane', 'customer'])->whereNull('returned_on')
            ->whereDate('starts_on', '<=', Rental::today()->toDateString())
            ->orderByRaw('due_on is null')->orderBy('due_on')->get();

        return [
            'total' => (new RentalReport(Rental::today()))->total(),
            'cranes' => Crane::query()->where('condition', '!=', 'sold')->count(),
            'out' => $out->unique('crane_id')->count(),
            'list' => $out->take(5)->values(),
        ];
    }

    /**
     * Quote requests in each of the last twelve weeks, Monday first.
     *
     * @return list<array{day: string, total: int}>
     */
    private function weeks(): array
    {
        $zone = config('klc.timezone');
        $first = now($zone)->startOfWeek(CarbonInterface::MONDAY)->subWeeks(11);
        $perWeek = QuoteRequest::query()->where('created_at', '>=', $first->utc())->pluck('created_at')
            ->countBy(fn ($at) => $at->setTimezone($zone)->startOfWeek(CarbonInterface::MONDAY)->toDateString());

        return array_map(function (int $week) use ($first, $perWeek): array {
            $day = $first->addWeeks($week)->toDateString();

            return ['day' => $day, 'total' => (int) ($perWeek[$day] ?? 0)];
        }, range(0, 11));
    }
}
