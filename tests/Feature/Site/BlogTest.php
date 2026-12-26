<?php

namespace Tests\Feature\Site;

use App\Models\Post;
use App\Support\ArticleBody;
use Database\Seeders\PostSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class BlogTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A published post, `$daysAgo` days old.
     *
     * @param  array<string, mixed>  $state
     */
    private function published(int $daysAgo, array $state = []): Post
    {
        return Post::factory()->create(['published_at' => now()->subDays($daysAgo), ...$state]);
    }

    public function test_the_listing_renders_in_both_languages(): void
    {
        $this->published(1);
        $this->published(2);

        $this->get('/blog')
            ->assertOk()
            ->assertSee('lang="en" dir="ltr"', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/blog')
                ->where('locale', 'en')
                ->has('lead.slug')
                ->has('posts.data', 1)
                ->where('counts.all', 2));

        $this->get('/ar/blog')
            ->assertOk()
            ->assertSee('lang="ar" dir="rtl"', false)
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/blog')
                ->where('locale', 'ar'));
    }

    public function test_the_page_renders_with_no_posts_at_all(): void
    {
        $this->get('/blog')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('lead', null)
                ->has('posts.data', 0)
                ->where('counts.all', 0));
    }

    public function test_the_cover_story_is_a_featured_post_or_else_the_newest(): void
    {
        $newest = $this->published(1);
        $older = $this->published(9);

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page->where('lead.slug', $newest->slug));

        $older->update(['is_featured' => true]);

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page->where('lead.slug', $older->slug));
    }

    public function test_the_cover_story_is_not_repeated_in_the_plain_list_but_is_in_a_narrowed_one(): void
    {
        $cover = $this->published(1, ['type' => 'blog', 'topic' => 'transport']);
        $other = $this->published(2, ['type' => 'blog', 'topic' => 'safety']);

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page
            ->where('lead.slug', $cover->slug)
            ->has('posts.data', 1)
            ->where('posts.data.0.slug', $other->slug));

        // Narrowed, the list is complete, and the cover story stays on top.
        $this->get('/blog?type=blog')->assertInertia(fn (Assert $page) => $page
            ->where('lead.slug', $cover->slug)
            ->has('posts.data', 2)
            ->where('posts.data.0.slug', $cover->slug));

        $this->get('/blog?topic=safety')->assertInertia(fn (Assert $page) => $page
            ->where('lead.slug', $cover->slug)
            ->has('posts.data', 1)
            ->where('posts.data.0.slug', $other->slug));
    }

    public function test_drafts_and_posts_dated_ahead_are_not_shown(): void
    {
        $shown = $this->published(1);
        $draft = Post::factory()->draft()->create();
        $ahead = Post::factory()->create(['published_at' => now()->addDay()]);

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page
            ->where('lead.slug', $shown->slug)
            ->has('posts.data', 0)
            ->where('counts.all', 1));

        $this->get("/blog/{$draft->slug}")->assertNotFound();
        $this->get("/blog/{$ahead->slug}")->assertNotFound();
        $this->get("/ar/blog/{$draft->slug}")->assertNotFound();
    }

    public function test_the_list_narrows_by_type_and_topic_and_counts_each_type(): void
    {
        $this->published(1, ['type' => 'news', 'topic' => 'company']);
        $this->published(2, ['type' => 'blog', 'topic' => 'transport']);
        $this->published(3, ['type' => 'blog', 'topic' => 'safety']);

        $this->get('/blog?type=news')->assertInertia(fn (Assert $page) => $page
            ->where('filters.type', 'news')
            ->has('posts.data', 1)
            ->where('posts.data.0.type', 'news')
            ->where('counts', ['all' => 3, 'news' => 1, 'blog' => 2]));

        // The counts on the tabs follow the topic, so a tab never promises
        // posts that the topic has ruled out.
        $this->get('/blog?topic=transport')->assertInertia(fn (Assert $page) => $page
            ->where('filters.topic', 'transport')
            ->has('posts.data', 1)
            ->where('counts', ['all' => 1, 'news' => 0, 'blog' => 1]));

        $this->get('/blog?type=news&topic=transport')->assertInertia(fn (Assert $page) => $page
            ->has('posts.data', 0));
    }

    public function test_values_that_are_not_on_the_lists_are_ignored(): void
    {
        $this->published(1);

        $this->get('/blog?type=video&topic=gossip&q[]=x')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('filters', ['type' => null, 'topic' => null, 'q' => '']));
    }

    public function test_search_looks_in_the_heading_the_summary_and_the_article_in_both_languages(): void
    {
        $this->published(1, ['title' => 'Counterweight on trailers', 'excerpt' => 'Plain.', 'body' => 'Plain.']);
        $this->published(2, ['title' => 'Plain', 'excerpt' => 'About outrigger mats.', 'body' => 'Plain.']);
        $this->published(3, ['title' => 'Plain two', 'excerpt' => 'Plain.', 'body' => "## Ground\n\nBearing pressure matters."]);
        $this->published(4, ['title' => 'Plain three', 'excerpt' => 'Plain.', 'body' => 'Plain.', 'title_ar' => 'تصريح الطريق']);

        foreach (['counterweight' => 1, 'outrigger' => 1, 'bearing pressure' => 1, 'تصريح' => 1, 'plain' => 4, 'nothing-like-this' => 0] as $words => $found) {
            $this->get('/blog?q='.urlencode($words))->assertInertia(fn (Assert $page) => $page
                ->where('filters.q', $words)
                ->has('posts.data', $found)
                ->where('posts.total', $found));
        }
    }

    public function test_search_takes_a_percent_sign_as_a_character_to_find(): void
    {
        $this->published(1, ['title' => 'Lifting at 85% of the chart']);
        $this->published(2, ['title' => 'Lifting at night']);

        $this->get('/blog?q='.urlencode('85%'))->assertInertia(fn (Assert $page) => $page->has('posts.data', 1));
        $this->get('/blog?q='.urlencode('%'))->assertInertia(fn (Assert $page) => $page->has('posts.data', 1));
        $this->get('/blog?q='.urlencode('_'))->assertInertia(fn (Assert $page) => $page->has('posts.data', 0));
    }

    public function test_the_list_is_paged(): void
    {
        $perPage = config('klc.posts.per_page');

        // The cover story, a full page of posts, and one more.
        foreach (range(1, $perPage + 2) as $day) {
            $this->published($day);
        }

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page
            ->has('posts.data', $perPage)
            ->where('posts.page', 1)
            ->where('posts.pages', 2));

        $this->get('/blog?page=2')->assertInertia(fn (Assert $page) => $page
            ->has('lead.slug')
            ->has('posts.data', 1)
            ->where('posts.page', 2));
    }

    public function test_an_article_opens_with_its_text_as_html(): void
    {
        $post = $this->published(1, [
            'title' => 'Setting up on soft ground',
            'points' => ['Mats spread the load.'],
            'body' => "Opening line.\n\n## Why mats\n\nThey spread the load.\n\n<script>alert(1)</script>\n\n## How many\n\n- one\n- two",
        ]);

        $this->get("/blog/{$post->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('site/blog-show')
                ->where('post.slug', $post->slug)
                ->where('post.title', 'Setting up on soft ground')
                ->where('post.points', ['Mats spread the load.'])
                ->where('post.sections', [
                    ['id' => 'why-mats', 'title' => 'Why mats'],
                    ['id' => 'how-many', 'title' => 'How many'],
                ])
                ->where('post.html', fn (string $html) => str_contains($html, '<h2 id="why-mats">Why mats</h2>')
                    && str_contains($html, '<li>one</li>')
                    && ! str_contains($html, '<script'))
                ->where('url', url("/blog/{$post->slug}")));

        $this->get("/ar/blog/{$post->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('locale', 'ar'));
    }

    public function test_an_article_offers_other_posts_with_the_same_topic_first(): void
    {
        $post = $this->published(5, ['topic' => 'transport']);
        $this->published(1, ['topic' => 'safety']);
        $this->published(2, ['topic' => 'safety']);
        $this->published(3, ['topic' => 'safety']);
        $same = $this->published(40, ['topic' => 'transport']);

        $this->get("/blog/{$post->slug}")->assertInertia(fn (Assert $page) => $page
            ->has('more', 3)
            ->where('more.0.slug', $same->slug)
            ->where('more', fn ($more) => ! collect($more)->pluck('slug')->contains($post->slug)));
    }

    public function test_an_address_with_no_post_is_not_found(): void
    {
        $this->get('/blog/no-such-post')->assertNotFound();
        $this->get('/ar/blog/no-such-post')->assertNotFound();
        $this->get('/blog/Not_A_Slug')->assertNotFound();
    }

    public function test_the_arabic_site_shows_a_post_in_english_until_it_is_fully_translated(): void
    {
        $post = $this->published(1, [
            'title' => 'English heading',
            'title_ar' => 'عنوان عربي',
            'author' => 'KLC rentals desk',
        ]);

        // A heading alone is not a translation: the article is still English.
        $this->get("/ar/blog/{$post->slug}")->assertInertia(fn (Assert $page) => $page
            ->where('post.lang', 'en')
            ->where('post.title', 'English heading'));

        $post->update(['excerpt_ar' => 'ملخّص', 'body_ar' => "## القسم الأول\n\nنص."]);

        $this->get("/ar/blog/{$post->slug}")->assertInertia(fn (Assert $page) => $page
            ->where('post.lang', 'ar')
            ->where('post.title', 'عنوان عربي')
            ->where('post.excerpt', 'ملخّص')
            // Small fields without a translation of their own stay as they are.
            ->where('post.author', 'KLC rentals desk')
            ->where('post.sections.0.title', 'القسم الأول'));

        $this->get("/blog/{$post->slug}")->assertInertia(fn (Assert $page) => $page
            ->where('post.lang', 'en')
            ->where('post.title', 'English heading'));
    }

    public function test_the_point_of_a_picture_to_keep_in_view_is_passed_on_only_when_well_formed(): void
    {
        $post = $this->published(1, ['cover_focus' => '80% 50%']);

        $this->get('/blog')->assertInertia(fn (Assert $page) => $page->where('lead.focus', '80% 50%'));

        foreach (['left top', '120% 50%', '50%', '50% 50%; color: red'] as $wrong) {
            $post->update(['cover_focus' => $wrong]);

            $this->get('/blog')->assertInertia(fn (Assert $page) => $page->where('lead.focus', null));
        }
    }

    public function test_pictures_in_an_article_become_figures_and_unsafe_links_are_dropped(): void
    {
        $body = ArticleBody::render(implode("\n\n", [
            '![Pads under an outrigger](/media/posts/outriggers-from-above-1920.webp "Mats under every pad.")',
            '[Bad](javascript:alert(1))',
            '[Elsewhere](https://example.com/page)',
        ]));

        $this->assertStringContainsString('<figure', $body['html']);
        $this->assertStringContainsString('/media/posts/outriggers-from-above-960.webp 960w', $body['html']);
        $this->assertStringContainsString('<figcaption>Mats under every pad.</figcaption>', $body['html']);
        $this->assertStringNotContainsString('javascript:', $body['html']);
        $this->assertStringContainsString('rel="noopener noreferrer"', $body['html']);
        $this->assertSame([], $body['sections']);
    }

    public function test_the_sample_posts_are_complete(): void
    {
        $this->seed(PostSeeder::class);
        // Running it again changes nothing.
        $this->seed(PostSeeder::class);

        $posts = Post::query()->published()->get();

        $this->assertCount(3, $posts);
        $this->assertSame(1, $posts->where('is_featured', true)->count());

        foreach ($posts as $post) {
            foreach (['-960.webp', '-1920.webp'] as $size) {
                $this->assertFileExists(public_path($post->cover.$size));
            }

            $this->assertSame('ar', $post->language('ar'), "{$post->slug} is not fully translated");
            $this->assertNotEmpty(ArticleBody::render($post->body)['sections']);
            $this->assertNotEmpty($post->points);

            $this->get("/blog/{$post->slug}")->assertOk();
            $this->get("/ar/blog/{$post->slug}")->assertOk();
        }
    }
}
