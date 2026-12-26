<?php

namespace Database\Seeders;

use App\Models\PageView;
use App\Models\QuoteRequest;
use App\Support\DemoData;
use Illuminate\Database\Seeder;

/**
 * MADE-UP quote requests and visits, to see the admin working. The people
 * do not exist: their addresses end in example.com. No email is sent for
 * them. Remove them all with "Remove sample data" on the dashboard.
 *
 *     php artisan db:seed --class=DemoSeeder
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command->warn('Sample data is not added to the live site.');

            return;
        }

        DemoData::clear();
        mt_srand(2026);
        $this->quotes();
        $this->visits();
        mt_srand();
    }

    private function quotes(): void
    {
        // Name, company, emirate, tonnes, message.
        $people = [
            ['Omar Haddad', 'Sample Contracting', 'dubai', 60, 'Two chillers to a roof at 48 m. Access from the service road only.'],
            ['Priya Nair', 'Example Facades', 'abu-dhabi', 12, 'Glass panels on a tower, about three weeks of lifting.'],
            ['خالد المنصوري', 'شركة المثال للمقاولات', 'sharjah', 35, 'نحتاج رافعة لتركيب جسور خرسانية لمدة شهر.'],
            ['Daniel Costa', 'Demo Steelworks', 'dubai', 90, 'Steel frame for a warehouse. Heaviest piece is 22 t at 18 m.'],
            ['Sara Yousef', null, 'ajman', 8, 'One water tank onto a villa roof.'],
            ['Imran Sheikh', 'Sample Power Services', 'fujairah', 140, 'Transformer replacement during a planned shutdown.'],
            ['Lena Fischer', 'Example Events', 'dubai', 15, 'Stage roof, one day up and one day down.'],
            ['مريم الشامسي', 'مؤسسة نموذج', 'ras-al-khaimah', 45, 'تركيب وحدات تكييف على سطح المبنى.'],
            ['George Mathew', 'Demo Marine', 'abu-dhabi', 200, 'Boat lift from the yard to the quay.'],
            ['Hana Rahimi', 'Sample Precast', 'umm-al-quwain', 30, 'Precast walls, six weeks, two shifts.'],
        ];
        // How long ago in days, and where the request stands by now.
        $history = [
            [0, 'new'], [0, 'new'], [1, 'new'], [2, 'new'], [3, 'contacted'], [5, 'contacted'], [6, 'quoted'], [9, 'contacted'],
            [12, 'quoted'], [15, 'won'], [18, 'quoted'], [22, 'lost'], [25, 'won'], [30, 'won'], [34, 'lost'], [38, 'won'],
            [43, 'quoted'], [47, 'won'], [52, 'lost'], [58, 'won'], [64, 'lost'], [70, 'won'],
        ];
        $sources = ['google / cpc / dubai-cranes', null, 'linkedin / social', null, null, 'google / cpc / crane-hire-uae', null];

        foreach ($history as $index => [$daysAgo, $status]) {
            [$name, $company, $emirate, $tonnes, $message] = $people[$index % count($people)];
            $number = $index % count($people) + 1;
            $at = now()->subDays($daysAgo)->subMinutes(mt_rand(20, 400));

            $quote = new QuoteRequest([
                'reference' => DemoData::REFERENCE.str_pad((string) ($index + 1), 4, '0', STR_PAD_LEFT),
                'customer_type' => $index < count($people) ? 'new' : 'existing',
                'name' => $name,
                'company' => $company,
                'phone' => '+971 50 000 00'.str_pad((string) $number, 2, '0', STR_PAD_LEFT),
                'email' => "customer{$number}@example.com",
                'equipment' => 'mobile-cranes',
                'duration' => config('klc.durations')[$index % 4],
                'start_date' => $at->addDays(mt_rand(5, 30))->toDateString(),
                'emirate' => $emirate,
                'load_tonnes' => $tonnes,
                'with_operator' => false,
                'message' => $message,
                'locale' => preg_match('/\p{Arabic}/u', $name) === 1 ? 'ar' : 'en',
                'status' => $status,
                'source' => $sources[$index % count($sources)],
            ]);

            if (in_array($status, ['quoted', 'won', 'lost'], true)) {
                $quote->quoted_period = 'weekly';
                $quote->quoted_rate = 9000 + $tonnes * 120;
            }

            $quote->created_at = $at;
            $quote->updated_at = $at;
            $quote->save();
        }
    }

    private function visits(): void
    {
        $pages = ['/', '/', '/', '/fleet', '/fleet', '/contact', '/quote', '/blog', '/leasing', '/portfolio', '/fleet/mobile-cranes'];
        $referrers = ['google.com', 'google.com', 'google.com', 'linkedin.com', 'bing.com', null, null, null];
        $today = now(config('klc.timezone'));
        $rows = [];

        for ($daysAgo = 89; $daysAgo >= 0; $daysAgo--) {
            $day = $today->subDays($daysAgo);
            // Busier as weeks go by, and quiet at the weekend.
            $visitors = (int) round((14 + (89 - $daysAgo) * 0.22 + mt_rand(-4, 5)) * ($day->isWeekend() ? 0.5 : 1));

            for ($visitor = 0; $visitor < $visitors; $visitor++) {
                $id = DemoData::VISITOR.mt_rand(1, 900);
                $device = mt_rand(1, 100) <= 58 ? 'mobile' : 'desktop';
                $locale = mt_rand(1, 100) <= 30 ? 'ar' : 'en';

                for ($page = 0, $opened = mt_rand(1, 5); $page < $opened; $page++) {
                    $rows[] = [
                        'visitor' => $id,
                        'day' => $day->toDateString(),
                        'path' => $page === 0 && mt_rand(1, 3) > 1 ? '/' : $pages[mt_rand(0, count($pages) - 1)],
                        'locale' => $locale,
                        'referrer' => $page === 0 ? $referrers[mt_rand(0, count($referrers) - 1)] : null,
                        'device' => $device,
                        'created_at' => $day->utc()->toDateTimeString(),
                    ];
                }
            }
        }

        foreach (array_chunk($rows, 100) as $chunk) {
            PageView::query()->insert($chunk);
        }
    }
}
