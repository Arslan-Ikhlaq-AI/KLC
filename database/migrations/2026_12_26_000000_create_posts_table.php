<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * News items and blog articles for the public site. English is
     * required; each Arabic column may be left empty, and the Arabic site
     * then shows the English text.
     */
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            // "news" or "blog" (config klc.posts.types).
            $table->string('type', 10)->index();
            $table->string('slug', 160)->unique();
            // One of config klc.posts.topics.
            $table->string('topic', 40)->nullable()->index();

            $table->string('title');
            $table->string('title_ar')->nullable();
            // The short summary on the cards and under the article's heading.
            $table->text('excerpt');
            $table->text('excerpt_ar')->nullable();
            // "In short": a few key points shown above the article.
            $table->json('points')->nullable();
            $table->json('points_ar')->nullable();
            // The article itself, written in Markdown.
            $table->longText('body');
            $table->longText('body_ar')->nullable();

            // Path of the cover picture without its size and extension, for
            // example /media/posts/crane-on-the-road. Two files are expected
            // beside it: -1920.webp and -960.webp.
            $table->string('cover')->nullable();
            $table->string('cover_alt')->nullable();
            $table->string('cover_alt_ar')->nullable();

            $table->string('author', 120)->nullable();
            $table->string('author_ar', 120)->nullable();

            // A featured post leads the listing page ahead of newer ones.
            $table->boolean('is_featured')->default(false);
            // "draft" or "published". A published post shows once
            // published_at has passed.
            $table->string('status', 12)->default('draft');
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'published_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
