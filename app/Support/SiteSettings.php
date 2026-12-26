<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Mail;

/**
 * The settings staff change from the admin, read once a request.
 */
class SiteSettings
{
    /** Kept encrypted in the database, with the APP_KEY. */
    private const SECRET = ['smtp_password'];

    /** @var array<string, string|null>|null */
    private ?array $values = null;

    public function get(string $key, ?string $default = null): ?string
    {
        $value = $this->all()[$key] ?? null;

        if ($value === null || $value === '') {
            return $default;
        }

        if (! in_array($key, self::SECRET, true)) {
            return $value;
        }

        try {
            return Crypt::decryptString($value);
        } catch (DecryptException) {
            // The APP_KEY has changed: the secret has to be typed in again.
            return $default;
        }
    }

    /**
     * @param  array<string, string|null>  $values
     */
    public function put(array $values): void
    {
        foreach ($values as $key => $value) {
            if ($value !== null && $value !== '' && in_array($key, self::SECRET, true)) {
                $value = Crypt::encryptString($value);
            }

            Setting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }

        $this->values = null;
    }

    /**
     * Everyone who is emailed a new quote request.
     *
     * @return list<string>
     */
    public function recipients(): array
    {
        $list = $this->get('quote_recipients', config('klc.quote_recipient'));

        return array_values(array_filter(array_map('trim', explode(',', (string) $list))));
    }

    public function hasSmtp(): bool
    {
        return $this->get('smtp_host') !== null;
    }

    /**
     * Whether mail leaves the server at all: an account is set up here or
     * in .env, where "log" only writes messages to the log file.
     */
    public function canSendMail(): bool
    {
        return $this->hasSmtp() || config('mail.default') !== 'log';
    }

    /**
     * Makes the account set in the admin the one all mail is sent with,
     * password resets included. Without one, .env is left to decide.
     */
    public function applyMail(): void
    {
        if (! $this->hasSmtp()) {
            return;
        }

        $security = $this->get('smtp_security', 'tls');

        config([
            'mail.default' => 'smtp',
            'mail.mailers.smtp' => [
                'transport' => 'smtp',
                'scheme' => $security === 'ssl' ? 'smtps' : 'smtp',
                'host' => $this->get('smtp_host'),
                'port' => (int) $this->get('smtp_port', '587'),
                'username' => $this->get('smtp_username'),
                'password' => $this->get('smtp_password'),
                // "tls" never falls back to sending the password in the clear.
                'require_tls' => $security === 'tls',
                'auto_tls' => $security !== 'none',
                'timeout' => 15,
            ],
            'mail.from' => [
                'address' => $this->get('mail_from_address', $this->get('smtp_username')),
                'name' => $this->get('mail_from_name', config('app.name')),
            ],
        ]);
    }

    /** Uses settings that were changed after the mailer was first made. */
    public function refreshMail(): void
    {
        $this->applyMail();
        Mail::forgetMailers();
    }

    /**
     * What the public site needs to show its cookie notice.
     *
     * @return array{banner: bool, categories: list<string>, analyticsId: string|null}
     */
    public function cookies(): array
    {
        return [
            'banner' => $this->get('cookie_banner', '1') === '1',
            // The kinds of cookie, besides the necessary ones, in use.
            'categories' => array_values(array_filter(
                CookieConsent::CATEGORIES,
                fn (string $category): bool => $this->get("cookie_{$category}", '1') === '1',
            )),
            'analyticsId' => $this->get('analytics_id'),
        ];
    }

    /**
     * @return array<string, string|null>
     */
    private function all(): array
    {
        if ($this->values !== null) {
            return $this->values;
        }

        try {
            return $this->values = Setting::query()->pluck('value', 'key')->all();
        } catch (QueryException) {
            // Not migrated yet: the public site still has to open.
            return $this->values = [];
        }
    }
}
