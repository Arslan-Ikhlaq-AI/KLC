<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;

/**
 * The account that opens the admin, from KLC_ADMIN_EMAIL and
 * KLC_ADMIN_PASSWORD in .env. An account that is already there keeps its
 * password, so seeding again never undoes a change made in the admin. To
 * set a new one: php artisan klc:admin <email> --password=<password>
 */
class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('klc.admin.email');

        if (! $email) {
            $this->command->warn('KLC_ADMIN_EMAIL is not set: no admin account was made.');

            return;
        }

        $exists = User::query()->where('email', $email)->exists();

        Artisan::call('klc:admin', [
            'email' => $email,
            ...($exists || ! config('klc.admin.password') ? [] : ['--password' => config('klc.admin.password')]),
        ], $this->command->getOutput());
    }
}
