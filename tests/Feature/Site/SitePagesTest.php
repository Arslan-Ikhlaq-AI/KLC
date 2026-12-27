<?php

namespace Tests\Feature\Site;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SitePagesTest extends TestCase
{
    public function test_english_pages_render_with_the_english_locale(): void
    {
        foreach (['/' => 'site/home', '/fleet' => 'site/fleet', '/leasing' => 'site/leasing', '/portfolio' => 'site/portfolio', '/contact' => 'site/contact', '/quote' => 'site/quote'] as $uri => $component) {
            $this->get($uri)
                ->assertOk()
                ->assertSee('lang="en" dir="ltr"', false)
                ->assertInertia(fn (Assert $page) => $page
                    ->component($component)
                    ->where('locale', 'en'));
        }
    }

    public function test_arabic_pages_render_right_to_left(): void
    {
        foreach (['/ar' => 'site/home', '/ar/fleet' => 'site/fleet', '/ar/leasing' => 'site/leasing', '/ar/portfolio' => 'site/portfolio', '/ar/contact' => 'site/contact', '/ar/quote' => 'site/quote'] as $uri => $component) {
            $this->get($uri)
                ->assertOk()
                ->assertSee('lang="ar" dir="rtl"', false)
                ->assertInertia(fn (Assert $page) => $page
                    ->component($component)
                    ->where('locale', 'ar')
                    ->where('company.address', config('klc.company.address.ar')));
        }
    }

    public function test_every_fleet_category_has_a_page_in_both_languages(): void
    {
        foreach (config('klc.fleet') as $slug) {
            $this->get("/fleet/{$slug}")
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('site/fleet-show')
                    ->where('category', $slug));

            $this->get("/ar/fleet/{$slug}")->assertOk();
        }
    }

    public function test_unknown_fleet_category_is_not_found(): void
    {
        $this->get('/fleet/not-a-machine')->assertNotFound();
        $this->get('/ar/fleet/not-a-machine')->assertNotFound();
    }

    public function test_quote_page_prefills_only_valid_values_from_the_query_string(): void
    {
        $this->get('/quote?equipment=crawler-cranes&load=40&emirate=sharjah&duration=weekly&size=150')
            ->assertInertia(fn (Assert $page) => $page
                ->where('equipment', ['crawler-cranes'])
                ->where('load', 40)
                ->where('emirate', 'sharjah')
                ->where('duration', 'weekly')
                ->where('size', 150));

        $this->get('/quote?equipment=spaceship&load=-3&emirate=qatar&duration=forever&size=60')
            ->assertInertia(fn (Assert $page) => $page
                ->where('equipment', [])
                ->where('load', null)
                ->where('emirate', null)
                ->where('duration', null)
                ->where('size', null));
    }

    public function test_dashboard_pages_stay_left_to_right(): void
    {
        $this->get('/login')->assertOk()->assertSee('lang="en" dir="ltr"', false);
    }
}
