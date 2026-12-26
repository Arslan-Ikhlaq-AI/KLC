<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Support\ArticleBody;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PostController extends Controller
{
    /**
     * The news and blog page: the cover story at the top, the other posts
     * in a grid under it. The grid can be narrowed to a type (?type=news),
     * a topic (?topic=transport) or to posts containing some words
     * (?q=outriggers).
     */
    public function index(Request $request): Response
    {
        $locale = app()->getLocale();
        $type = $this->choice($request, 'type', config('klc.posts.types'));
        $topic = $this->choice($request, 'topic', config('klc.posts.topics'));
        $search = is_string($request->query('q')) ? mb_substr(trim($request->query('q')), 0, 80) : '';

        // Everything that matches the topic and the words, of either type:
        // the tabs show how many of each there are.
        $inScope = Post::query()
            ->published()
            ->when($topic, fn (Builder $query) => $query->where('topic', $topic))
            ->when($search !== '', fn (Builder $query) => $query->where(function (Builder $query) use ($search) {
                // The words are looked for as typed: a % or _ in them is
                // a character to find, not a wildcard.
                $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';

                foreach (['title', 'title_ar', 'excerpt', 'excerpt_ar', 'body', 'body_ar'] as $column) {
                    $query->orWhereRaw("{$column} like ? escape '!'", [$like]);
                }
            }));

        $perType = (clone $inScope)->toBase()
            ->selectRaw('type, count(*) as total')
            ->groupBy('type')
            ->pluck('total', 'type');

        $matching = (clone $inScope)->when($type, fn (Builder $query) => $query->where('type', $type));

        // The cover story heads the page whatever the list is narrowed to:
        // a featured post if there is one, or the newest.
        $cover = Post::query()->published()->orderByDesc('is_featured')->newest()->first();

        // On the plain page the cover story is not repeated in the grid.
        // A narrowed list is complete: every post that matches is in it.
        $narrowed = $type || $topic || $search !== '';

        $posts = (clone $matching)
            ->when($cover && ! $narrowed, fn (Builder $query) => $query->whereKeyNot($cover->getKey()))
            ->newest()
            ->paginate(config('klc.posts.per_page'))
            ->withQueryString();

        return Inertia::render('site/blog', [
            'lead' => $cover ? $this->card($cover, $locale) : null,
            'posts' => [
                'data' => $posts->getCollection()->map(fn (Post $post) => $this->card($post, $locale))->all(),
                'page' => $posts->currentPage(),
                'pages' => $posts->lastPage(),
                'total' => $posts->total(),
            ],
            'filters' => ['type' => $type, 'topic' => $topic, 'q' => $search],
            'counts' => [
                'all' => (int) $perType->sum(),
                'news' => (int) ($perType['news'] ?? 0),
                'blog' => (int) ($perType['blog'] ?? 0),
            ],
        ]);
    }

    /**
     * One article, with up to three others to read next.
     */
    public function show(string $slug): Response
    {
        $locale = app()->getLocale();
        $post = Post::query()->published()->where('slug', $slug)->firstOrFail();
        $body = ArticleBody::render($post->text('body', $locale));

        // Posts on the same topic come first, then the newest of the rest.
        $more = Post::query()
            ->published()
            ->whereKeyNot($post->getKey())
            ->orderByRaw('case when topic = ? then 0 else 1 end', [$post->topic])
            ->newest()
            ->limit(3)
            ->get();

        return Inertia::render('site/blog-show', [
            'post' => [
                ...$this->card($post, $locale),
                'points' => $post->text('points', $locale),
                'html' => $body['html'],
                'sections' => $body['sections'],
                'updated' => $post->updated_at?->toIso8601String(),
            ],
            'more' => $more->map(fn (Post $other) => $this->card($other, $locale))->all(),
            'url' => url()->current(),
        ]);
    }

    /**
     * A query string value, kept only if it is one of the values allowed.
     *
     * @param  list<string>  $allowed
     */
    private function choice(Request $request, string $key, array $allowed): ?string
    {
        $value = $request->query($key);

        return is_string($value) && in_array($value, $allowed, true) ? $value : null;
    }

    /**
     * What a card, and the top of an article, shows of a post.
     *
     * @return array<string, mixed>
     */
    private function card(Post $post, string $locale): array
    {
        return [
            'id' => $post->id,
            'slug' => $post->slug,
            'type' => $post->type,
            'topic' => $post->topic,
            'title' => $post->text('title', $locale),
            'excerpt' => $post->text('excerpt', $locale),
            'cover' => $post->cover,
            'coverAlt' => $post->text('cover_alt', $locale),
            'focus' => $post->focus(),
            'author' => $post->text('author', $locale),
            'date' => $post->published_at?->toIso8601String(),
            'minutes' => $post->minutes($locale),
            // The language the words are in: a post that has not been
            // translated is shown in English on the Arabic site.
            'lang' => $post->language($locale),
        ];
    }
}
