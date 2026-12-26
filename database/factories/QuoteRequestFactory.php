<?php

namespace Database\Factories;

use App\Models\QuoteRequest;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<QuoteRequest>
 */
class QuoteRequestFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'reference' => 'KLC-'.now()->format('ymd').'-'.Str::upper(Str::random(5)),
            'customer_type' => 'new',
            'name' => fake()->name(),
            'company' => fake()->company(),
            'phone' => '+971 50 123 4567',
            'email' => fake()->safeEmail(),
            'equipment' => fake()->randomElement(config('klc.fleet')),
            'duration' => fake()->randomElement(config('klc.durations')),
            'start_date' => now()->addWeek()->toDateString(),
            'emirate' => fake()->randomElement(config('klc.emirates')),
            'site_location' => fake()->streetAddress(),
            'load_tonnes' => fake()->numberBetween(5, 200),
            'with_operator' => true,
            'message' => fake()->sentence(),
            'locale' => 'en',
            'status' => 'new',
        ];
    }
}
