<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class MakeAdmin extends Command
{
    protected $signature = 'klc:admin {email : The address to sign in with} {--name=KLC admin} {--password= : Leave out to have one made}';

    protected $description = 'Create an admin account, or make an existing account an admin';

    public function handle(): int
    {
        $email = Str::lower(trim((string) $this->argument('email')));

        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            $this->error('That is not an email address.');

            return self::FAILURE;
        }

        $user = User::query()->where('email', $email)->first();
        $given = $this->option('password');
        $password = $given ?: ($user ? null : Str::password(16, symbols: false));

        $user ??= new User(['name' => $this->option('name'), 'email' => $email]);

        if ($password) {
            $user->password = $password;
        }

        $user->forceFill(['is_admin' => true, 'email_verified_at' => $user->email_verified_at ?? now()])->save();

        $this->info("{$email} can now use the admin.");

        if ($password && ! $given) {
            $this->line("Password: {$password}");
        }

        return self::SUCCESS;
    }
}
