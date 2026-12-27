<?php

namespace Tests\Feature\Site;

use App\Mail\QuoteRequestReceived;
use App\Models\QuoteRequest;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class QuoteRequestTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'customer_type' => 'new',
            'name' => 'Site Engineer',
            'company' => 'Example Contracting',
            'phone' => '+971 50 123 4567',
            'email' => 'engineer@example.com',
            'equipment' => 'mobile-cranes',
            'duration' => 'monthly',
            'start_date' => now()->addWeek()->toDateString(),
            'emirate' => 'dubai',
            'site_location' => 'Plot 12',
            'load_tonnes' => '18.5',
            'message' => 'Chiller lift to roof level.',
            'website' => '',
            ...$overrides,
        ];
    }

    public function test_a_visitor_can_request_a_quote(): void
    {
        Mail::fake();
        config(['klc.quote_recipient' => 'rentals@example.com']);

        $response = $this->from('/quote')->post('/quote', $this->payload());

        $response->assertRedirect('/quote')->assertSessionHas('quote_reference');

        $quote = QuoteRequest::sole();
        $this->assertSame('mobile-cranes', $quote->equipment);
        $this->assertSame('en', $quote->locale);
        $this->assertSame(18.5, $quote->load_tonnes);
        $this->assertSame(session('quote_reference'), $quote->reference);

        Mail::assertSent(QuoteRequestReceived::class, fn (QuoteRequestReceived $mail) => $mail->hasTo('rentals@example.com'));
    }

    public function test_several_machines_can_be_asked_for_at_once(): void
    {
        Mail::fake();
        config(['klc.quote_recipient' => 'rentals@example.com']);

        $this->from('/quote')
            ->post('/quote', $this->payload(['more_equipment' => ['forklifts', 'dump-trucks']]))
            ->assertSessionHasNoErrors();

        $this->assertSame('Mobile Cranes, Forklifts, Dump Trucks', QuoteRequest::sole()->machines());

        Mail::assertSent(QuoteRequestReceived::class, function (QuoteRequestReceived $mail) {
            $mail->assertHasSubject('Quote request '.QuoteRequest::sole()->reference.' – Mobile Cranes, Forklifts, Dump Trucks');
            $mail->assertSeeInHtml('Mobile Cranes, Forklifts, Dump Trucks');

            return true;
        });
    }

    public function test_the_other_machines_must_be_ones_klc_lists_and_not_repeat(): void
    {
        foreach ([['spaceship'], ['mobile-cranes'], ['forklifts', 'forklifts'], [['forklifts']]] as $more) {
            $this->from('/quote')
                ->post('/quote', $this->payload(['more_equipment' => $more]))
                ->assertSessionHasErrors('more_equipment.0');
        }

        $this->assertDatabaseCount('quote_requests', 0);
    }

    public function test_the_form_opens_with_the_machines_in_the_address(): void
    {
        $this->get('/quote?equipment=dump-trucks,spaceship,excavators')
            ->assertInertia(fn (Assert $page) => $page->where('equipment', ['excavators', 'dump-trucks']));

        $this->get('/quote?equipment=not-sure')
            ->assertInertia(fn (Assert $page) => $page->where('equipment', ['not-sure']));

        $this->get('/quote?equipment[]=excavators')
            ->assertInertia(fn (Assert $page) => $page->where('equipment', []));
    }

    public function test_the_reference_is_shown_on_the_next_page(): void
    {
        $this->from('/quote')->post('/quote', $this->payload());

        $this->get('/quote')->assertInertia(fn (Assert $page) => $page
            ->where('quoteReference', QuoteRequest::sole()->reference));
    }

    public function test_a_request_sent_from_the_contact_page_returns_there_with_its_reference(): void
    {
        $this->from('/contact')
            ->post('/quote', $this->payload())
            ->assertRedirect('/contact');

        $this->get('/contact')->assertInertia(fn (Assert $page) => $page
            ->component('site/contact')
            ->where('quoteReference', QuoteRequest::sole()->reference));
    }

    public function test_arabic_requests_are_stored_with_their_locale_and_no_mail_without_a_recipient(): void
    {
        Mail::fake();
        config(['klc.quote_recipient' => null]);

        $this->from('/ar/quote')
            ->post('/ar/quote', $this->payload(['equipment' => 'not-sure', 'start_date' => '', 'load_tonnes' => '']))
            ->assertRedirect('/ar/quote');

        $quote = QuoteRequest::sole();
        $this->assertSame('ar', $quote->locale);
        $this->assertNull($quote->start_date);
        $this->assertNull($quote->load_tonnes);

        Mail::assertNothingSent();
    }

    public function test_invalid_requests_are_rejected(): void
    {
        $this->from('/quote')
            ->post('/quote', $this->payload([
                'name' => '',
                'email' => 'not-an-email',
                'phone' => 'call me',
                'equipment' => 'spaceship',
                'emirate' => 'qatar',
                'start_date' => now()->subDay()->toDateString(),
            ]))
            ->assertSessionHasErrors(['name', 'email', 'phone', 'equipment', 'emirate', 'start_date']);

        $this->assertDatabaseCount('quote_requests', 0);
    }

    public function test_validation_messages_are_arabic_on_the_arabic_site(): void
    {
        $this->from('/ar/quote')
            ->post('/ar/quote', $this->payload(['name' => '']))
            ->assertSessionHasErrors(['name' => 'هذا الحقل مطلوب.']);
    }

    public function test_bots_that_fill_the_honeypot_are_not_stored(): void
    {
        Mail::fake();

        $this->from('/quote')
            ->post('/quote', $this->payload(['website' => 'https://spam.example']))
            ->assertRedirect('/quote')
            ->assertSessionHas('quote_reference');

        $this->assertDatabaseCount('quote_requests', 0);
        Mail::assertNothingSent();
    }

    public function test_only_staff_emails_can_read_quote_requests(): void
    {
        QuoteRequest::factory()->count(2)->create();
        config(['klc.admin_emails' => ['boss@klc.example']]);

        $this->get('/dashboard/quotes')->assertRedirect('/login');

        $this->actingAs(User::factory()->create(['email' => 'visitor@example.com']))
            ->get('/dashboard/quotes')
            ->assertForbidden();

        $this->actingAs(User::factory()->create(['email' => 'boss@klc.example']))
            ->get('/dashboard/quotes')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('quotes/index')
                ->has('quotes.data', 2)
                ->where('auth.isAdmin', true));
    }
}
