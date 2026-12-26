<?php

namespace App\Support;

use App\Mail\QuoteRequestReceived;
use App\Models\QuoteRequest;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

/**
 * Emails a quote request to staff and records on the request whether it
 * went, so that a mail problem shows in the admin and never loses a lead.
 */
class QuoteNotifier
{
    public function __construct(private SiteSettings $settings) {}

    public function send(QuoteRequest $quote): bool
    {
        $recipients = $this->settings->recipients();

        if ($recipients === []) {
            return $this->failed($quote, 'No address is set to receive quote requests.');
        }

        if (! $this->settings->canSendMail()) {
            return $this->failed($quote, 'Email sending is not set up yet.');
        }

        try {
            Mail::to($recipients)->send(new QuoteRequestReceived($quote));
        } catch (Throwable $e) {
            report($e);

            return $this->failed($quote, $e->getMessage());
        }

        $quote->forceFill(['emailed_at' => now(), 'email_error' => null])->save();

        return true;
    }

    private function failed(QuoteRequest $quote, string $reason): bool
    {
        $quote->forceFill(['email_error' => Str::limit($reason, 480)])->save();

        return false;
    }
}
