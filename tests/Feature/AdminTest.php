<?php

namespace Tests\Feature;

use App\Mail\QuoteRequestReceived;
use App\Models\Post;
use App\Models\QuoteRequest;
use App\Models\Setting;
use App\Models\User;
use App\Support\SiteSettings;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['is_admin' => true])->save();

        return $user;
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function smtp(array $overrides = []): array
    {
        return [
            'recipients' => 'desk@example.com, boss@example.com',
            'host' => 'smtp.gmail.com',
            'port' => 587,
            'security' => 'tls',
            'username' => 'sender@example.com',
            'password' => 'abcd efgh ijkl mnop',
            'from_address' => 'sender@example.com',
            'from_name' => 'KLC',
            ...$overrides,
        ];
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function article(array $overrides = []): array
    {
        return [
            'type' => 'blog', 'slug' => 'a-new-post', 'title' => 'A new post', 'excerpt' => 'Short.',
            'body' => "## Part\n\nWords.", 'points' => ['One', ''], 'points_ar' => [],
            'is_featured' => false, 'status' => 'published', 'published_at' => '',
            ...$overrides,
        ];
    }

    public function test_every_admin_page_is_for_admins_only(): void
    {
        $quote = QuoteRequest::factory()->create();
        $post = Post::factory()->create();
        $pages = ['quotes', 'quotes/export', "quotes/{$quote->id}", 'contacts', 'contacts/export', 'posts', 'posts/create', "posts/{$post->id}/edit", 'email', 'cookies', 'visitors'];

        foreach ($pages as $page) {
            $this->get("/dashboard/{$page}")->assertRedirect('/login');
        }

        $this->actingAs(User::factory()->create());

        foreach ($pages as $page) {
            $this->get("/dashboard/{$page}")->assertForbidden();
        }

        $this->put('/dashboard/email', $this->smtp())->assertForbidden();
        $this->post('/dashboard/posts', $this->article())->assertForbidden();
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page->where('summary', null));

        $this->actingAs($this->admin());

        foreach ($pages as $page) {
            $this->get("/dashboard/{$page}")->assertOk();
        }
    }

    public function test_registering_cannot_make_an_admin(): void
    {
        $this->post('/register', [
            'name' => 'Visitor', 'email' => 'visitor@example.com',
            'password' => 'password-1234', 'password_confirmation' => 'password-1234', 'is_admin' => true,
        ]);

        $this->assertFalse(User::sole()->is_admin);
    }

    public function test_quotes_can_be_found_updated_exported_and_deleted(): void
    {
        $quote = QuoteRequest::factory()->create(['name' => '=cmd()', 'phone' => '+971 50 123 4567']);
        QuoteRequest::factory()->create(['name' => 'Someone Else']);
        $this->actingAs($this->admin());

        $this->patch("/dashboard/quotes/{$quote->id}", ['status' => 'won', 'notes' => 'Called.'])->assertSessionHasNoErrors();
        $this->assertSame(['won', 'Called.'], [$quote->refresh()->status, $quote->notes]);
        $this->patch("/dashboard/quotes/{$quote->id}", ['status' => 'nonsense'])->assertSessionHasErrors('status');

        $this->get('/dashboard/quotes?status=won')->assertInertia(fn (Assert $page) => $page
            ->has('quotes.data', 1)->where('counts.all', 2)->where('auth.newQuotes', 1));
        $this->get('/dashboard/quotes?q=Someone')->assertInertia(fn (Assert $page) => $page->has('quotes.data', 1));

        $csv = $this->get('/dashboard/quotes/export?status=won')->streamedContent();
        $this->assertStringContainsString("'=cmd()", $csv);
        $this->assertStringContainsString('+971 50 123 4567', $csv);
        $this->assertStringNotContainsString('Someone Else', $csv);

        $this->delete("/dashboard/quotes/{$quote->id}")->assertRedirect('/dashboard/quotes');
        $this->assertModelMissing($quote);
    }

    public function test_contacts_are_listed_once_with_their_latest_details(): void
    {
        QuoteRequest::factory()->create(['email' => 'one@example.com', 'phone' => '+971 1111111']);
        QuoteRequest::factory()->create(['email' => 'One@example.com', 'phone' => '+971 2222222']);
        QuoteRequest::factory()->create(['email' => 'two@example.com']);

        $this->actingAs($this->admin())->get('/dashboard/contacts?q=one@')->assertInertia(fn (Assert $page) => $page
            ->has('contacts.data', 1)
            ->where('contacts.data.0.requests', 2)
            ->where('contacts.data.0.phone', '+971 2222222'));

        $this->assertStringContainsString('two@example.com', $this->get('/dashboard/contacts/export')->streamedContent());
    }

    public function test_the_smtp_account_is_saved_encrypted_and_used(): void
    {
        $this->actingAs($this->admin())->put('/dashboard/email', $this->smtp())->assertSessionHasNoErrors();

        $this->assertStringNotContainsString('abcd', (string) Setting::query()->find('smtp_password')?->value);
        $this->get('/dashboard/email')->assertDontSee('abcdefgh')->assertInertia(fn (Assert $page) => $page
            ->where('hasPassword', true)->missing('settings.password'));

        app(SiteSettings::class)->applyMail();
        $this->assertSame('smtp', config('mail.default'));
        $this->assertSame('abcdefghijklmnop', config('mail.mailers.smtp.password'));
        $this->assertTrue(config('mail.mailers.smtp.require_tls'));
        $this->assertSame('sender@example.com', config('mail.from.address'));

        // Left empty the password is kept, but not for another account.
        $this->put('/dashboard/email', $this->smtp(['password' => '', 'from_name' => 'KLC Rentals']))->assertSessionHasNoErrors();
        $this->assertSame('abcdefghijklmnop', app(SiteSettings::class)->get('smtp_password'));
        $this->put('/dashboard/email', $this->smtp(['password' => '', 'host' => 'smtp.example.com']))->assertSessionHasErrors('password');
        $this->put('/dashboard/email', $this->smtp(['recipients' => 'desk@example.com, nobody']))->assertSessionHasErrors('recipients');
    }

    public function test_a_quote_request_is_emailed_to_the_addresses_set_in_the_admin(): void
    {
        app(SiteSettings::class)->put(['quote_recipients' => 'desk@example.com, boss@example.com']);
        Mail::fake();

        $this->post('/quote', QuoteRequest::factory()->raw(['website' => '']))->assertSessionHasNoErrors();

        Mail::assertSent(QuoteRequestReceived::class, fn (QuoteRequestReceived $mail) => $mail->hasTo('desk@example.com') && $mail->hasTo('boss@example.com'));
        $this->assertNotNull(QuoteRequest::sole()->emailed_at);
    }

    public function test_a_mail_failure_keeps_the_request_and_says_why(): void
    {
        // Nothing listens on this port.
        app(SiteSettings::class)->put(['quote_recipients' => 'desk@example.com', 'smtp_host' => '127.0.0.1', 'smtp_port' => '1', 'smtp_security' => 'none', 'mail_from_address' => 'a@example.com']);

        $this->post('/quote', QuoteRequest::factory()->raw(['website' => '']))->assertSessionHas('quote_reference');

        $quote = QuoteRequest::sole();
        $this->assertNull($quote->emailed_at);
        $this->assertStringContainsString('127.0.0.1', (string) $quote->email_error);

        $this->actingAs($this->admin())->post('/dashboard/email/test')->assertSessionHasErrors('test');
    }

    public function test_the_quote_email_shows_the_request(): void
    {
        $quote = QuoteRequest::factory()->create(['equipment' => 'mobile-cranes', 'message' => 'Chiller lift.']);

        (new QuoteRequestReceived($quote))
            ->assertSeeInHtml($quote->phone)
            ->assertSeeInHtml('Mobile Cranes')
            ->assertSeeInHtml('Chiller lift.')
            ->assertSeeInHtml("/dashboard/quotes/{$quote->id}");
    }

    public function test_a_post_is_published_from_the_admin_and_shows_on_the_site(): void
    {
        $old = Post::factory()->create(['is_featured' => true]);
        $this->actingAs($this->admin())->post('/dashboard/posts', $this->article(['is_featured' => true]))->assertSessionHasNoErrors();

        $post = Post::query()->where('slug', 'a-new-post')->sole();
        $this->assertSame(['One'], $post->points);
        $this->assertFalse($old->refresh()->is_featured);
        $this->get('/blog/a-new-post')->assertOk();
        $this->get('/blog')->assertInertia(fn (Assert $page) => $page->where('lead.slug', 'a-new-post'));

        // Taken off the site, then deleted.
        $this->put("/dashboard/posts/{$post->id}", $this->article(['status' => 'draft']))->assertSessionHasNoErrors();
        $this->get('/blog/a-new-post')->assertNotFound();
        $this->delete("/dashboard/posts/{$post->id}");
        $this->assertModelMissing($post);
    }

    public function test_a_post_can_be_scheduled_in_dubai_time(): void
    {
        $this->travelTo('2026-12-27 10:00:00');
        $this->actingAs($this->admin())->post('/dashboard/posts', $this->article(['published_at' => '2026-12-27T15:00']));

        $this->assertSame('2026-12-27 11:00:00', Post::sole()->published_at?->toDateTimeString());
        $this->get('/blog/a-new-post')->assertNotFound();
        $this->travelTo('2026-12-27 11:00:01');
        $this->get('/blog/a-new-post')->assertOk();
    }

    public function test_a_draft_needs_only_a_title_and_a_published_post_needs_its_words(): void
    {
        $bare = ['excerpt' => '', 'body' => ''];
        $this->actingAs($this->admin());

        $this->post('/dashboard/posts', $this->article($bare))->assertSessionHasErrors(['excerpt', 'body']);
        $this->post('/dashboard/posts', $this->article([...$bare, 'status' => 'draft']))->assertSessionHasNoErrors();
        $this->post('/dashboard/posts', $this->article())->assertSessionHasErrors('slug');
        $this->post('/dashboard/posts', $this->article(['slug' => 'Not OK', 'cover' => 'https://evil.example/x']))->assertSessionHasErrors(['slug', 'cover']);

        $this->post('/dashboard/posts/'.Post::sole()->id.'/duplicate')->assertSessionHasNoErrors();
        $this->assertDatabaseHas('posts', ['slug' => 'a-new-post-copy', 'status' => 'draft']);
    }

    public function test_an_uploaded_picture_is_made_in_both_sizes(): void
    {
        Storage::fake('public');
        $this->actingAs($this->admin());

        $path = $this->post('/dashboard/posts/pictures', ['picture' => UploadedFile::fake()->image('My Crane.jpg', 2400, 1350)])
            ->assertOk()->json('path');

        $this->assertMatchesRegularExpression('~^/storage/posts/my-crane-[a-z0-9]{6}$~', $path);

        foreach ([1920 => 1080, 960 => 540] as $width => $height) {
            $size = getimagesizefromstring((string) Storage::disk('public')->get(substr($path, 9)."-{$width}.webp"));
            $this->assertSame([$width, $height, IMAGETYPE_WEBP], array_slice((array) $size, 0, 3));
        }

        $this->postJson('/dashboard/posts/pictures', ['picture' => UploadedFile::fake()->create('page.php', 10, 'text/php')])->assertUnprocessable();
    }

    public function test_the_preview_removes_html(): void
    {
        $html = $this->actingAs($this->admin())
            ->postJson('/dashboard/posts/preview', ['body' => "## Hello\n\n<script>alert(1)</script>"])->json('html');

        $this->assertStringContainsString('<h2', $html);
        $this->assertStringNotContainsString('<script', $html);
    }

    public function test_cookie_settings_reach_the_site(): void
    {
        $this->get('/ar/cookies')->assertInertia(fn (Assert $page) => $page
            ->component('site/cookies')->where('cookies.banner', true)->where('cookies.analyticsId', null)
            ->where('cookies.categories', ['preferences', 'statistics', 'marketing']));

        $this->actingAs($this->admin());
        $this->put('/dashboard/cookies', ['banner' => true, 'categories' => ['spying'], 'analyticsId' => '"><script>'])
            ->assertSessionHasErrors(['analyticsId', 'categories.0']);
        $this->put('/dashboard/cookies', ['banner' => false, 'categories' => ['statistics'], 'analyticsId' => 'G-ABC123DEF4'])->assertSessionHasNoErrors();

        $this->get('/cookies')->assertInertia(fn (Assert $page) => $page
            ->where('cookies.banner', false)->where('cookies.categories', ['statistics'])->where('cookies.analyticsId', 'G-ABC123DEF4'));
    }

    public function test_visits_are_counted_only_with_permission(): void
    {
        $visit = ['path' => '/fleet', 'locale' => 'en', 'referrer' => 'google.com'];
        $visitor = str_repeat('ab', 16);

        $this->postJson('/visits', $visit)->assertNoContent();
        $this->withUnencryptedCookies(['klc_cookies' => 'p1.s0.m1', 'klc_visitor' => $visitor])->withCredentials()->postJson('/visits', $visit)->assertNoContent();
        $this->assertDatabaseCount('page_views', 0);

        $this->withUnencryptedCookies(['klc_cookies' => 'p0.s1.m0', 'klc_visitor' => $visitor])->withCredentials();
        $this->postJson('/visits', $visit)->assertNoContent();
        $this->postJson('/visits', ['path' => 'javascript:x', 'locale' => 'en'])->assertUnprocessable();
        $this->assertDatabaseCount('page_views', 1);

        $this->actingAs($this->admin());
        $this->postJson('/visits', $visit);
        $this->assertDatabaseCount('page_views', 1);
        $this->get('/dashboard/visitors?days=7')->assertInertia(fn (Assert $page) => $page
            ->has('daily', 7)->where('daily.6.visitors', 1)->where('totals.views', 1)
            ->where('pages.0', ['label' => '/fleet', 'total' => 1])->where('referrers.0.label', 'google.com'));

        // Switched off in the admin, a visitor's yes no longer counts.
        app(SiteSettings::class)->put(['cookie_statistics' => '0']);
        auth()->logout();
        $this->postJson('/visits', $visit);
        $this->assertDatabaseCount('page_views', 1);
    }

    public function test_the_advert_is_saved_with_a_quote_only_with_permission(): void
    {
        Mail::fake();
        $quote = QuoteRequest::factory()->raw(['website' => '']);

        $this->withUnencryptedCookies(['klc_cookies' => 'p1.s1.m0', 'klc_source' => 'google / cpc'])->post('/quote', $quote);
        $this->withUnencryptedCookies(['klc_cookies' => 'p0.s0.m1', 'klc_source' => 'google / cpc / <b>dubai</b>'])->post('/quote', $quote);

        $this->assertSame([null, 'google / cpc / bdubai/b'], QuoteRequest::query()->orderBy('id')->pluck('source')->all());
    }

    public function test_the_front_page_opens_in_the_language_last_used(): void
    {
        $this->withUnencryptedCookies(['klc_cookies' => 'p0', 'klc_lang' => 'ar'])->get('/')->assertOk();
        $this->withUnencryptedCookies(['klc_cookies' => 'p1', 'klc_lang' => 'ar'])->get('/')->assertRedirect('/ar');
        // Following the "English" link on the site is not undone.
        $this->get('/', ['Referer' => url('/ar')])->assertOk();
    }

    public function test_seeding_makes_the_admin_and_sample_data_and_can_be_repeated(): void
    {
        config(['klc.admin' => ['email' => 'boss@example.com', 'password' => 'first-word-1']]);
        Mail::fake();
        $this->seed();
        QuoteRequest::factory()->create();
        Post::query()->first()?->update(['title' => 'Changed in the admin']);
        $boss = User::sole();
        $boss->update(['password' => 'changed-word-2']);
        $this->seed();

        $this->assertTrue($boss->refresh()->is_admin);
        $this->assertTrue(password_verify('changed-word-2', $boss->password));
        $this->assertDatabaseHas('posts', ['title' => 'Changed in the admin']);
        $this->assertDatabaseCount('quote_requests', 23);
        Mail::assertNothingSent();

        $this->actingAs($boss)->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('summary.hasSamples', true)->has('summary.weeks', 12)->has('summary.visits', 30));
        $this->delete('/dashboard/samples');
        $this->assertDatabaseCount('quote_requests', 1);
        $this->assertDatabaseCount('page_views', 0);
    }

    public function test_an_admin_account_is_made_from_the_command_line(): void
    {
        $this->artisan('klc:admin', ['email' => 'Boss@example.com', '--password' => 'secret-word-1'])->assertSuccessful();

        $this->post('/login', ['email' => 'boss@example.com', 'password' => 'secret-word-1']);
        $this->assertAuthenticated();
        $this->get('/dashboard/quotes')->assertOk();
    }
}
