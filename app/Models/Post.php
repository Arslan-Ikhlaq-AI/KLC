<?php

namespace App\Models;

use Database\Factories\PostFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * A news item or a blog article on the public site.
 *
 * @property int $id
 * @property string $type
 * @property string $slug
 * @property string|null $topic
 * @property string $title
 * @property string|null $title_ar
 * @property string $excerpt
 * @property string|null $excerpt_ar
 * @property list<string>|null $points
 * @property list<string>|null $points_ar
 * @property string $body
 * @property string|null $body_ar
 * @property string|null $cover
 * @property string|null $cover_alt
 * @property string|null $cover_alt_ar
 * @property string|null $cover_focus
 * @property string|null $author
 * @property string|null $author_ar
 * @property bool $is_featured
 * @property string $status
 * @property Carbon|null $published_at
 */
class Post extends Model
{
    /** @use HasFactory<PostFactory> */
    use HasFactory;

    /**
     * @var list<string>
     */
    protected $fillable = [
        'type',
        'slug',
        'topic',
        'title',
        'title_ar',
        'excerpt',
        'excerpt_ar',
        'points',
        'points_ar',
        'body',
        'body_ar',
        'cover',
        'cover_alt',
        'cover_alt_ar',
        'cover_focus',
        'author',
        'author_ar',
        'is_featured',
        'status',
        'published_at',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'points' => 'array',
            'points_ar' => 'array',
            'is_featured' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * Posts visitors may see: published, and not dated in the future.
     *
     * @param  Builder<Post>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }

    /**
     * Newest first. Posts published at the same moment keep a fixed order.
     *
     * @param  Builder<Post>  $query
     */
    public function scopeNewest(Builder $query): void
    {
        $query->orderByDesc('published_at')->orderByDesc('id');
    }

    /**
     * The language a post is shown in on the site in `$locale`. A post is
     * shown in Arabic only once its heading, summary and article have all
     * been translated; until then the Arabic site shows it in English,
     * so a page is never half in one language and half in the other.
     */
    public function language(string $locale): string
    {
        return $locale === 'ar'
            && filled($this->title_ar)
            && filled($this->excerpt_ar)
            && filled($this->body_ar) ? 'ar' : 'en';
    }

    /**
     * A field in the language the post is shown in. A smaller field that
     * has no translation of its own (the author, the picture's
     * description, the key points) falls back to English.
     *
     * @return ($field is 'points' ? list<string> : string|null)
     */
    public function text(string $field, string $locale): string|array|null
    {
        $value = $this->getAttribute($field);

        if ($this->language($locale) === 'ar' && filled($this->getAttribute("{$field}_ar"))) {
            $value = $this->getAttribute("{$field}_ar");
        }

        return $field === 'points' ? array_values($value ?? []) : $value;
    }

    /**
     * The point of the picture every frame keeps in view, as it is written
     * in the styles ("80% 50%": from the left, from the top). Anything not
     * in that form is left out, and the frame keeps the middle.
     */
    public function focus(): ?string
    {
        return preg_match('/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/', (string) $this->cover_focus) === 1
            ? $this->cover_focus
            : null;
    }

    /**
     * Minutes it takes to read the article, at a steady reading pace.
     */
    public function minutes(string $locale): int
    {
        $text = strip_tags((string) $this->text('body', $locale));
        $words = count(preg_split('/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY) ?: []);

        return max(1, (int) round($words / 210));
    }
}
