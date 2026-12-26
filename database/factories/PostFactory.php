<?php

namespace Database\Factories;

use App\Models\Post;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = rtrim(fake()->unique()->sentence(6), '.');

        return [
            'type' => fake()->randomElement(config('klc.posts.types')),
            'slug' => Str::slug($title),
            'topic' => fake()->randomElement(config('klc.posts.topics')),
            'title' => $title,
            'excerpt' => fake()->paragraph(2),
            'points' => [fake()->sentence(), fake()->sentence()],
            'body' => "## First part\n\n".fake()->paragraph()."\n\n## Second part\n\n".fake()->paragraph(),
            'cover' => '/media/posts/crane-on-the-road',
            'cover_alt' => 'A mobile crane',
            'author' => 'KLC rentals desk',
            'is_featured' => false,
            'status' => 'published',
            'published_at' => fake()->dateTimeBetween('-6 months', '-1 day'),
        ];
    }

    /**
     * A post that is still being written.
     */
    public function draft(): static
    {
        return $this->state(['status' => 'draft', 'published_at' => null]);
    }
}
