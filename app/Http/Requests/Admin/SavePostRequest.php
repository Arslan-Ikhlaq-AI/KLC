<?php

namespace App\Http\Requests\Admin;

use App\Models\Post;
use App\Support\PostPicture;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

/**
 * A post as the admin's form sends it. A draft needs only its English
 * title and address; the summary and the article are asked for when it is
 * published.
 */
class SavePostRequest extends FormRequest
{
    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $post = $this->route('post');

        return [
            'type' => ['required', Rule::in(config('klc.posts.types'))],
            'slug' => [
                'required', 'string', 'max:160', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
                Rule::unique('posts', 'slug')->ignore($post instanceof Post ? $post->getKey() : null),
            ],
            'topic' => ['nullable', Rule::in(config('klc.posts.topics'))],
            'title' => ['required', 'string', 'max:200'],
            'title_ar' => ['nullable', 'string', 'max:200'],
            'excerpt' => ['nullable', 'required_if:status,published', 'string', 'max:600'],
            'excerpt_ar' => ['nullable', 'string', 'max:600'],
            'points' => ['array', 'max:8'],
            'points.*' => ['nullable', 'string', 'max:300'],
            'points_ar' => ['array', 'max:8'],
            'points_ar.*' => ['nullable', 'string', 'max:300'],
            'body' => ['nullable', 'required_if:status,published', 'string', 'max:200000'],
            'body_ar' => ['nullable', 'string', 'max:200000'],
            'cover' => ['nullable', 'string', 'max:200', 'regex:'.PostPicture::PATTERN],
            'cover_alt' => ['nullable', 'string', 'max:250'],
            'cover_alt_ar' => ['nullable', 'string', 'max:250'],
            'cover_focus' => ['nullable', 'regex:/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/'],
            'author' => ['nullable', 'string', 'max:120'],
            'author_ar' => ['nullable', 'string', 'max:120'],
            'is_featured' => ['boolean'],
            'status' => ['required', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date_format:Y-m-d\TH:i'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Give the post a title.',
            'slug.required' => 'Give the post a web address.',
            'slug.regex' => 'Use small letters, numbers and single dashes only.',
            'slug.unique' => 'Another post already has this address.',
            'excerpt.required_if' => 'Write a short summary before publishing.',
            'body.required_if' => 'Write the article before publishing.',
        ];
    }

    /**
     * The checked values, as the posts table keeps them.
     *
     * @return array<string, mixed>
     */
    public function fields(): array
    {
        $fields = $this->validated();

        foreach (['excerpt', 'body'] as $key) {
            $fields[$key] = $fields[$key] ?? '';
        }

        foreach (['points', 'points_ar'] as $key) {
            $points = array_values(array_filter($fields[$key] ?? [], filled(...)));
            $fields[$key] = $points === [] ? null : $points;
        }

        $date = $fields['published_at'] ?? null;

        // Published without a date means now. Dates are typed in Dubai time.
        $fields['published_at'] = $date
            ? Carbon::createFromFormat('Y-m-d\TH:i', $date, config('klc.timezone'))->utc()
            : ($fields['status'] === 'published' ? now() : null);

        return $fields;
    }
}
