<?php

namespace Database\Seeders;

use App\Models\Crane;
use App\Models\Customer;
use App\Models\Rental;
use App\Support\DemoData;
use Illuminate\Database\Seeder;

/**
 * MADE-UP machines, customers and rentals, prices included, to see the
 * tracking at work. "Remove sample data" on the dashboard takes them away.
 *
 *     php artisan db:seed --class=RentalSeeder
 */
class RentalSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->isProduction()) {
            $this->command->warn('Sample data is not added to the live site.');

            return;
        }

        DemoData::clearRentals();
        $today = Rental::today();

        $cranes = collect([
            [50, 1800, 11000, 38000], [50, 1800, 11000, 38000], [75, 2600, 16000, 54000], [100, 3500, 21500, 72000],
            [150, 5200, 32000, 108000], [200, 7000, 43000, 145000], [500, 19000, 118000, 400000],
        ])->map(fn (array $row, int $index) => Crane::query()->create([
            'name' => "{$row[0]} t mobile crane",
            'number' => 'SAMPLE-'.($index + 1),
            'tonnes' => $row[0],
            'daily_rate' => $row[1],
            'weekly_rate' => $row[2],
            'monthly_rate' => $row[3],
            'condition' => $index === 5 ? 'workshop' : 'ready',
            'is_sample' => true,
        ]))->concat(collect([
            ['30 t excavator', 'excavators', 30, 1200, 7000, 22000], ['5 t forklift', 'forklifts', 5, 450, 2500, 7500],
        ])->map(fn (array $row, int $index) => Crane::query()->create([
            'name' => $row[0],
            'category' => $row[1],
            'number' => 'SAMPLE-'.($index + 8),
            'tonnes' => $row[2],
            'daily_rate' => $row[3],
            'weekly_rate' => $row[4],
            'monthly_rate' => $row[5],
            'is_sample' => true,
        ])));

        $customers = collect([
            ['Omar Haddad', 'Sample Contracting'], ['Priya Nair', 'Example Facades'], ['Daniel Costa', 'Demo Steelworks'],
            ['George Mathew', 'Demo Marine'], ['Hana Rahimi', 'Sample Precast'],
        ])->map(fn (array $row, int $index) => Customer::query()->create([
            'name' => $row[0],
            'company' => $row[1],
            'phone' => '+971 50 000 001'.$index,
            'email' => 'renter'.($index + 1).'@example.com',
            'is_sample' => true,
        ]));

        // Crane, customer, price for, went out (days ago), came back (days ago), due back (days from now).
        $rentals = [
            [0, 0, 'monthly', 160, 70, null], [0, 4, 'monthly', 48, null, 14], [1, 1, 'weekly', 95, 61, null],
            [1, 2, 'daily', 6, null, 4], [2, 3, 'weekly', 130, 103, null], [2, 0, 'monthly', 75, 12, null],
            [3, 2, 'monthly', 110, 21, null], [3, 1, 'weekly', 16, null, -2], [4, 4, 'daily', 58, 47, null],
            [4, 3, 'daily', -5, null, 12], [5, 0, 'monthly', 145, 30, null], [6, 3, 'daily', 40, 34, null],
            [7, 0, 'monthly', 35, null, 25], [8, 4, 'weekly', 12, null, 9],
        ];

        foreach ($rentals as [$crane, $customer, $period, $out, $back, $due]) {
            Rental::query()->create([
                'crane_id' => $cranes[$crane]->id,
                'customer_id' => $customers[$customer]->id,
                'period' => $period,
                'rate' => $cranes[$crane]->getAttribute("{$period}_rate"),
                'starts_on' => $today->subDays($out),
                'returned_on' => $back === null ? null : $today->subDays($back),
                'due_on' => $due === null ? null : $today->addDays($due),
                'is_sample' => true,
            ]);
        }
    }
}
