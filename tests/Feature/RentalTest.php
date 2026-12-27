<?php

namespace Tests\Feature;

use App\Http\Requests\Admin\SaveRentalRequest;
use App\Models\Crane;
use App\Models\Customer;
use App\Models\QuoteRequest;
use App\Models\Rental;
use App\Models\User;
use App\Support\DemoData;
use Carbon\CarbonImmutable;
use Database\Seeders\RentalSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RentalTest extends TestCase
{
    use RefreshDatabase;

    private Crane $crane;

    private Customer $customer;

    protected function setUp(): void
    {
        parent::setUp();

        $this->travelTo(CarbonImmutable::parse('2026-12-20 12:00', 'Asia/Dubai'));
        $this->crane = Crane::query()->create(['name' => '100 t crane', 'number' => 'K-1', 'tonnes' => 100]);
        $this->customer = Customer::query()->create(['name' => 'Aisha', 'company' => 'Example Works']);
        $user = User::factory()->create();
        $user->forceFill(['is_admin' => true])->save();
        $this->actingAs($user);
    }

    private function rental(string $period, float $rate, string $from, ?string $back = null, ?string $due = null): Rental
    {
        return Rental::query()->create([
            'crane_id' => $this->crane->id, 'customer_id' => $this->customer->id, 'period' => $period,
            'rate' => $rate, 'starts_on' => $from, 'returned_on' => $back, 'due_on' => $due,
        ])->refresh();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function form(array $overrides = []): array
    {
        return [
            'crane_id' => $this->crane->id, 'customer_id' => $this->customer->id, 'rate' => '3500', 'period' => 'daily',
            'starts_on' => '2026-12-18', 'due_on' => '', 'returned_on' => '', ...$overrides,
        ];
    }

    private function inMonth(Rental $rental, string $month): float
    {
        $from = CarbonImmutable::parse("{$month}-01");

        return $rental->earnedBetween($from, $from->endOfMonth()->startOfDay());
    }

    public function test_the_pages_are_for_admins_only(): void
    {
        $rental = $this->rental('daily', 100, '2026-12-01');
        $this->actingAs(User::factory()->create());

        foreach (['cranes', 'cranes/create', "cranes/{$this->crane->id}/edit", 'customers', 'customers/create', "customers/{$this->customer->id}/edit", 'rentals', 'rentals/create', "rentals/{$rental->id}/edit", 'monthly-totals', 'monthly-totals/export'] as $page) {
            $this->get("/dashboard/{$page}")->assertForbidden();
        }

        $this->post('/dashboard/rentals', $this->form())->assertForbidden();
        $this->patch("/dashboard/rentals/{$rental->id}/return", ['returned_on' => '2026-12-02'])->assertForbidden();
    }

    public function test_daily_and_weekly_prices_count_both_end_days(): void
    {
        $daily = $this->rental('daily', 1000, '2026-11-28', '2026-12-03');
        $this->assertSame(6, $daily->days);
        $this->assertSame(6000.0, $daily->total);
        $this->assertSame(3000.0, $this->inMonth($daily, '2026-11'));
        $this->assertSame(3000.0, $this->inMonth($daily, '2026-12'));

        $this->assertSame(14000.0, $this->rental('weekly', 7000, '2026-10-01', '2026-10-14')->total);
        $this->assertSame(10000.0, $this->rental('weekly', 7000, '2026-10-01', '2026-10-10')->total);
    }

    public function test_a_month_runs_from_the_day_the_crane_goes_out(): void
    {
        $this->assertSame(31000.0, $this->rental('monthly', 31000, '2026-10-01', '2026-10-31')->total);

        $rental = $this->rental('monthly', 31000, '2026-01-15', '2026-02-14');
        $this->assertSame(31000.0, $rental->total);
        $this->assertSame(17000.0, $this->inMonth($rental, '2026-01'));
        $this->assertSame(14000.0, $this->inMonth($rental, '2026-02'));

        // From the 31st, over a short month, then half of a 30-day one.
        $this->assertSame(10000.0, $this->rental('monthly', 10000, '2026-01-31', '2026-02-27')->total);
        $this->assertSame(15000.0, $this->rental('monthly', 10000, '2026-05-01', '2026-06-15')->total);
    }

    public function test_the_months_of_a_rental_add_up_to_its_total(): void
    {
        $rental = $this->rental('monthly', 9999.99, '2026-03-17', '2026-11-05');
        $sum = array_sum(array_map(fn (int $month) => $this->inMonth($rental, sprintf('2026-%02d', $month)), range(1, 12)));

        $this->assertEqualsWithDelta($rental->total, $sum, 0.001);
    }

    public function test_a_crane_still_out_counts_up_to_today(): void
    {
        $this->assertSame([20, 'out'], [($open = $this->rental('daily', 100, '2026-12-01'))->days, $open->state]);
        $this->assertSame('late', $this->rental('daily', 100, '2026-12-01', due: '2026-12-19')->state);
        $booked = $this->rental('daily', 100, '2026-12-25', due: '2027-01-03');
        $this->assertSame(['booked', 0, 0.0], [$booked->state, $booked->days, $booked->total]);
        $december = CarbonImmutable::parse('2026-12-01');
        $this->assertSame(700.0, $booked->earnedBetween($december, $december->endOfMonth()->startOfDay(), true));
    }

    public function test_a_crane_is_rented_out_and_returned(): void
    {
        $this->post('/dashboard/rentals', $this->form())->assertSessionHasNoErrors()->assertRedirect('/dashboard/rentals');
        $rental = Rental::query()->sole();
        $this->assertSame(10500.0, $rental->total);

        $this->patch("/dashboard/rentals/{$rental->id}/return", ['returned_on' => '2026-12-21'])->assertSessionHasErrors('returned_on');
        $this->patch("/dashboard/rentals/{$rental->id}/return", ['returned_on' => '2026-12-17'])->assertSessionHasErrors('returned_on');
        $this->patch("/dashboard/rentals/{$rental->id}/return", ['returned_on' => '2026-12-19'])->assertSessionHasNoErrors();
        $this->assertSame(7000.0, $rental->refresh()->total);

        foreach (['', '?show=out', '?show=returned&q=example', "/{$rental->id}/edit", '/create'] as $page) {
            $this->get("/dashboard/rentals{$page}")->assertOk();
        }
    }

    public function test_a_new_customer_can_be_added_with_the_rental(): void
    {
        $this->post('/dashboard/rentals', $this->form(['customer_id' => '']))->assertSessionHasErrors('customer_id');
        $this->post('/dashboard/rentals', $this->form(['customer_id' => '', 'new_customer' => ['name' => 'Bilal', 'company' => '', 'phone' => '050']]))
            ->assertSessionHasNoErrors();
        $this->assertSame('Bilal', Rental::query()->sole()->customer->name);
    }

    public function test_one_crane_cannot_be_with_two_customers(): void
    {
        $first = $this->rental('daily', 100, '2026-12-10', due: '2026-12-22');

        $this->post('/dashboard/rentals', $this->form(['starts_on' => '2026-12-22']))->assertSessionHasErrors('crane_id');
        $this->post('/dashboard/rentals', $this->form(['starts_on' => '2026-12-01']))->assertSessionHasErrors('crane_id');
        $this->post('/dashboard/rentals', $this->form(['starts_on' => '2026-12-01', 'returned_on' => '2026-12-09']))->assertSessionHasNoErrors();
        $this->post('/dashboard/rentals', $this->form(['starts_on' => '2026-12-23']))->assertSessionHasNoErrors();
        // Saving a rental does not clash with itself.
        $this->put("/dashboard/rentals/{$first->id}", $this->form(['starts_on' => '2026-12-10', 'due_on' => '2026-12-21']))->assertSessionHasNoErrors();
    }

    public function test_the_monthly_page_adds_everything_up(): void
    {
        $this->rental('daily', 1000, '2026-11-28', '2026-12-03');
        $this->rental('daily', 500, '2026-12-11');

        $this->get('/dashboard/monthly-totals')->assertInertia(fn (Assert $page) => $page
            ->where('total', 8000)->where('expected', 13500)->where('allTime', 11000)
            ->has('rows', 2)->where('cranes.0.days', 13)->has('cranes.0.spans', 2)
            ->where('customers.0.total', 8000)->has('months', 12)->where('months.10.total', 3000)->where('months.11.total', 8000));
        $this->get('/dashboard/monthly-totals?month=2026-11')->assertInertia(fn (Assert $page) => $page
            ->where('total', 3000)->where('expected', null));
        $this->get('/dashboard/monthly-totals?month=nonsense')->assertOk();
        $csv = $this->get('/dashboard/monthly-totals/export?month=2026-12')->assertOk()->streamedContent();
        $this->assertStringContainsString('Example Works', $csv);
        $this->assertStringContainsString('Total,,,,,,,13,8000', $csv);
        $this->get('/dashboard')->assertInertia(fn (Assert $page) => $page
            ->where('summary.rentals.total', 8000)->where('summary.rentals.out', 1)->has('summary.rentals.list', 1));
    }

    public function test_cranes_and_customers_are_managed(): void
    {
        $this->post('/dashboard/cranes', ['name' => 'Another', 'number' => 'K-1', 'condition' => 'ready'])->assertSessionHasErrors('number');
        $this->post('/dashboard/cranes', ['name' => 'Another', 'number' => 'K-2', 'category' => 'spaceship', 'condition' => 'ready'])->assertSessionHasErrors('category');
        $this->post('/dashboard/cranes', ['name' => 'Another', 'number' => 'K-2', 'category' => 'excavators', 'daily_rate' => '1800.50', 'condition' => 'ready'])->assertSessionHasNoErrors();
        $this->assertSame('excavators', Crane::query()->where('number', 'K-2')->sole()->category);
        $this->put("/dashboard/cranes/{$this->crane->id}", ['name' => 'Renamed', 'number' => 'K-1', 'condition' => 'workshop'])->assertSessionHasNoErrors();
        $this->post('/dashboard/customers', ['name' => 'Bilal', 'email' => 'nope'])->assertSessionHasErrors('email');
        $this->rental('daily', 100, '2026-12-01');

        // One with rentals is kept; one without can go.
        $this->delete("/dashboard/cranes/{$this->crane->id}");
        $this->delete("/dashboard/customers/{$this->customer->id}");
        $this->assertSame([2, 1], [Crane::query()->count(), Customer::query()->count()]);
        $this->delete('/dashboard/cranes/'.Crane::query()->where('number', 'K-2')->sole()->id);
        $this->assertSame(1, Crane::query()->count());

        $this->get('/dashboard/cranes')->assertInertia(fn (Assert $page) => $page->where('cranes.0.state', 'out')->where('cranes.0.month', 2000));
        $this->get('/dashboard/customers?q=example')->assertInertia(fn (Assert $page) => $page->where('customers.data.0.out', 1));
    }

    public function test_a_quote_request_goes_from_new_to_rented_out(): void
    {
        $quote = QuoteRequest::factory()->create(['status' => 'new']);
        $url = "/dashboard/quotes/{$quote->id}";

        $this->patch($url, ['status' => 'contacted'])->assertSessionHasNoErrors();
        $this->patch($url, ['quoted_rate' => '72000'])->assertSessionHasErrors('quoted_period');
        $this->patch($url, ['quoted_rate' => '72000', 'quoted_period' => 'monthly'])->assertSessionHasNoErrors();
        $this->assertSame(['quoted', 72000.0], [$quote->refresh()->status, $quote->quoted_rate]);

        $this->followingRedirects()->post("{$url}/customer")->assertInertia(fn (Assert $page) => $page
            ->component('rentals/form')->where('quote.id', $quote->id)->where('quote.quoted_rate', 72000));
        $this->assertSame('quoted', $quote->refresh()->status);

        $this->post('/dashboard/rentals', $this->form(['quote_request_id' => $quote->id, 'due_on' => '2026-12-27']))->assertSessionHasNoErrors();
        $rental = Rental::query()->sole();
        $this->assertSame(['won', $quote->id, 35000.0], [$quote->refresh()->status, $rental->quote_request_id, $rental->planned]);
        $this->get($url)->assertInertia(fn (Assert $page) => $page->has('rentals', 1));
        $this->get('/dashboard/quotes')->assertInertia(fn (Assert $page) => $page->where('quotes.data.0.rentals.0.id', $rental->id));

        // Changing the rental keeps the link, and a new price does not undo "won".
        $this->put("/dashboard/rentals/{$rental->id}", $this->form())->assertSessionHasNoErrors();
        $this->patch($url, ['quoted_rate' => '70000', 'quoted_period' => 'monthly']);
        $this->assertSame([$quote->id, 'won'], [$rental->refresh()->quote_request_id, $quote->refresh()->status]);

        // Deleting the request keeps the rental.
        $this->delete($url);
        $this->assertNull($rental->refresh()->quote_request_id);
    }

    public function test_a_quote_request_becomes_a_customer_once(): void
    {
        $quote = QuoteRequest::factory()->create(['email' => 'Someone@example.com']);
        $this->post("/dashboard/quotes/{$quote->id}/customer")->assertRedirectContains('/dashboard/rentals/create?customer=');
        $this->post("/dashboard/quotes/{$quote->id}/customer");
        $this->assertSame(2, Customer::query()->count());
    }

    public function test_sample_rentals_leave_real_ones_alone(): void
    {
        $this->rental('daily', 100, '2026-12-01');
        $this->seed(RentalSeeder::class);
        $this->seed(RentalSeeder::class);
        $this->assertSame([10, 15], [Crane::query()->count(), Rental::query()->count()]);

        // No sample has a crane in two places.
        foreach (Rental::query()->get() as $rental) {
            $this->assertNull(SaveRentalRequest::clash($rental, $rental->id));
        }

        $kept = Crane::query()->where('is_sample', true)->firstOrFail();
        Rental::query()->create(['crane_id' => $kept->id, 'customer_id' => $this->customer->id, 'rate' => 1, 'period' => 'daily', 'starts_on' => '2026-01-01', 'returned_on' => '2026-01-02']);
        DemoData::clear();
        $this->assertSame([2, 1, 2], [Crane::query()->count(), Customer::query()->count(), Rental::query()->count()]);
        $this->assertFalse(DemoData::exists());
    }
}
