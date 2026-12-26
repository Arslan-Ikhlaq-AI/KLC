<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SavePostRequest;
use App\Models\Post;
use App\Support\ArticleBody;
use App\Support\PostPicture;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

class PostController extends Controller
{
    public function index(Request $request): Response
    {
        $words = $request->query('q');
        $search = is_string($words) ? mb_substr(trim($words), 0, 80) : '';
        $show = $request->query('show');
        $show = in_array($show, ['live', 'scheduled', 'draft'], true) ? $show : null;

        $posts = Post::query()
            ->when($search !== '', fn (Builder $query) => $query->where(function (Builder $query) use ($search) {
                $like = '%'.str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search).'%';
                $query->whereRaw("title like ? escape '!'", [$like])
                    ->orWhereRaw("title_ar like ? escape '!'", [$like]);
            }))
            ->when($show === 'live', fn (Builder $query) => $query->published())
            ->when($show === 'draft', fn (Builder $query) => $query->where('status', 'draft'))
            ->when($show === 'scheduled', fn (Builder $query) => $query->where('status', 'published')->where('published_at', '>', now()))
            // Drafts, which have no date yet, come first.
            ->orderByRaw('case when published_at is null then 0 else 1 end')
            ->newest()
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Post $post) => [
                'id' => $post->id,
                'slug' => $post->slug,
                'title' => $post->title,
                'type' => $post->type,
                'topic' => $post->topic,
                'cover' => $post->cover,
                'featured' => $post->is_featured,
                'arabic' => $post->language('ar') === 'ar',
                'state' => $this->state($post),
                'date' => $post->published_at?->toIso8601String(),
            ]);

        return Inertia::render('posts/index', [
            'posts' => $posts,
            'filters' => ['q' => $search, 'show' => $show],
        ]);
    }

    public function create(): Response
    {
        return $this->form(null);
    }

    public function store(SavePostRequest $request): RedirectResponse
    {
        $post = Post::create($request->fields());
        $this->saved($post);

        return to_route('admin.posts.edit', $post);
    }

    public function edit(Post $post): Response
    {
        return $this->form($post);
    }

    public function update(SavePostRequest $request, Post $post): RedirectResponse
    {
        $post->update($request->fields());
        $this->saved($post);

        return back();
    }

    public function destroy(Post $post): RedirectResponse
    {
        $post->delete();
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Post deleted.']);

        return to_route('admin.posts.index');
    }

    /** A copy to start a similar post from, kept as a draft. */
    public function duplicate(Post $post): RedirectResponse
    {
        $base = mb_substr($post->slug, 0, 140).'-copy';
        $slug = $base;

        for ($n = 2; Post::query()->where('slug', $slug)->exists(); $n++) {
            $slug = "{$base}-{$n}";
        }

        $copy = $post->replicate();
        $copy->fill([
            'slug' => $slug,
            'title' => mb_substr($post->title, 0, 190).' (copy)',
            'status' => 'draft',
            'published_at' => null,
            'is_featured' => false,
        ])->save();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Copied to a new draft.']);

        return to_route('admin.posts.edit', $copy);
    }

    /** The article as its page will show it. */
    public function preview(Request $request): JsonResponse
    {
        $input = $request->validate(['body' => ['nullable', 'string', 'max:200000']]);

        return response()->json(['html' => ArticleBody::render($input['body'] ?? '')['html']]);
    }

    public function picture(Request $request): JsonResponse
    {
        $request->validate([
            'picture' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:12288', 'dimensions:min_width=600,max_width=8000,max_height=8000'],
        ], [
            'picture.mimes' => 'Choose a JPG, PNG or WebP picture.',
            'picture.max' => 'The picture is larger than 12 MB.',
            'picture.dimensions' => 'The picture must be between 600 and 8,000 pixels wide.',
        ]);

        try {
            return response()->json(['path' => PostPicture::store($request->file('picture'))]);
        } catch (RuntimeException $e) {
            throw ValidationException::withMessages(['picture' => $e->getMessage()]);
        }
    }

    private function form(?Post $post): Response
    {
        return Inertia::render('posts/form', [
            'post' => $post ? [
                ...$post->only([
                    'id', 'type', 'slug', 'topic', 'title', 'title_ar', 'excerpt', 'excerpt_ar', 'body', 'body_ar',
                    'cover', 'cover_alt', 'cover_alt_ar', 'cover_focus', 'author', 'author_ar', 'is_featured', 'status',
                ]),
                'points' => $post->points ?? [],
                'points_ar' => $post->points_ar ?? [],
                'published_at' => $post->published_at?->setTimezone(config('klc.timezone'))->format('Y-m-d\TH:i'),
                'state' => $this->state($post),
            ] : null,
            'types' => config('klc.posts.types'),
            'topics' => config('klc.posts.topics'),
            'library' => PostPicture::library(),
        ]);
    }

    /** One post at a time heads the news page. */
    private function saved(Post $post): void
    {
        if ($post->is_featured) {
            Post::query()->whereKeyNot($post->getKey())->where('is_featured', true)->update(['is_featured' => false]);
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => match ($this->state($post)) {
            'live' => 'Saved. The post is on the site.',
            'scheduled' => 'Saved. The post will appear at the time you set.',
            default => 'Draft saved.',
        }]);
    }

    private function state(Post $post): string
    {
        return match (true) {
            $post->status !== 'published' => 'draft',
            $post->published_at?->isFuture() => 'scheduled',
            default => 'live',
        };
    }
}
