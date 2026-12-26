<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Everything a new copy of the site needs to be looked at. It is safe
     * to run again: the admin's password and any post that is already
     * there are left as they are, and the sample data is made afresh.
     */
    public function run(): void
    {
        $this->call([
            AdminSeeder::class,
            // The first posts on the news and blog page (sample content).
            PostSeeder::class,
            // Made-up quote requests and visits (not on the live site).
            DemoSeeder::class,
            // Made-up cranes, customers and rentals (not on the live site).
            RentalSeeder::class,
        ]);
    }
}
