<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\SiteSettings;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Mail\Message;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class EmailController extends Controller
{
    public function __construct(private SiteSettings $settings) {}

    public function edit(): Response
    {
        return Inertia::render('email/index', [
            'settings' => [
                'recipients' => implode(', ', $this->settings->recipients()),
                'host' => $this->settings->get('smtp_host', ''),
                'port' => (int) $this->settings->get('smtp_port', '587'),
                'security' => $this->settings->get('smtp_security', 'tls'),
                'username' => $this->settings->get('smtp_username', ''),
                'from_address' => $this->settings->get('mail_from_address', ''),
                'from_name' => $this->settings->get('mail_from_name', config('app.name')),
            ],
            // The password itself never leaves the server.
            'hasPassword' => $this->settings->get('smtp_password') !== null,
            'ready' => $this->settings->canSendMail(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        // A saved password belongs to the account it was typed for.
        $sameAccount = $request->input('host') === $this->settings->get('smtp_host')
            && $request->input('username') === $this->settings->get('smtp_username');
        $keepsPassword = $sameAccount && $this->settings->get('smtp_password') !== null;

        $input = $request->validate([
            'recipients' => ['required', 'string', 'max:500', function (string $attribute, mixed $value, Closure $fail) {
                foreach (explode(',', (string) $value) as $address) {
                    if (filter_var(trim($address), FILTER_VALIDATE_EMAIL) === false) {
                        $fail('Enter email addresses, separated by commas.');

                        return;
                    }
                }
            }],
            'host' => ['required', 'string', 'max:190', 'regex:/^[A-Za-z0-9.\-]+$/'],
            'port' => ['required', 'integer', 'between:1,65535'],
            'security' => ['required', Rule::in(['tls', 'ssl', 'none'])],
            'username' => ['nullable', 'string', 'max:190'],
            'password' => [Rule::requiredIf($request->filled('username') && ! $keepsPassword), 'nullable', 'string', 'max:500'],
            'from_address' => ['required', 'email', 'max:190'],
            'from_name' => ['required', 'string', 'max:120'],
        ], [
            'host.regex' => 'Enter only the server name, such as smtp.gmail.com.',
            'password.required' => 'Enter the password for this account.',
        ]);

        $password = $input['password'] ?? null;

        // Google shows its app passwords in groups of four.
        if ($password && Str::lower($input['host']) === 'smtp.gmail.com') {
            $password = str_replace(' ', '', $password);
        }

        $this->settings->put([
            'quote_recipients' => $input['recipients'],
            'smtp_host' => $input['host'],
            'smtp_port' => (string) $input['port'],
            'smtp_security' => $input['security'],
            'smtp_username' => $input['username'] ?? null,
            'mail_from_address' => $input['from_address'],
            'mail_from_name' => $input['from_name'],
            ...($password || ! $keepsPassword ? ['smtp_password' => $password] : []),
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Email settings saved.']);

        return back();
    }

    /** Sends a short message with the saved settings, to see that they work. */
    public function test(): RedirectResponse
    {
        $recipients = $this->settings->recipients();

        if ($recipients === [] || ! $this->settings->canSendMail()) {
            throw ValidationException::withMessages(['test' => 'Save the email settings first.']);
        }

        $this->settings->refreshMail();

        try {
            Mail::raw(
                "This is a test from the KLC admin.\n\nEmail sending works. New quote requests will arrive at this address.",
                fn (Message $message) => $message->to($recipients)->subject('KLC email test'),
            );
        } catch (Throwable $e) {
            report($e);

            throw ValidationException::withMessages(['test' => Str::limit($e->getMessage(), 480)]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Test email sent to '.implode(', ', $recipients).'.']);

        return back();
    }
}
