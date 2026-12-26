<?php

namespace App\Providers;

use App\Models\User;
use App\Support\SiteSettings;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->scoped(SiteSettings::class);

        // The email account set in the admin is put in place the first time
        // a request sends mail.
        $this->app->beforeResolving('mail.manager', fn () => $this->app->make(SiteSettings::class)->applyMail());
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();

        // The admin holds customer contact details and the email account:
        // accounts made with `php artisan klc:admin`, or listed in .env.
        Gate::define('manage-site', fn (User $user): bool => $user->is_admin || in_array(
            $user->email,
            config('klc.admin_emails'),
            true,
        ));
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
