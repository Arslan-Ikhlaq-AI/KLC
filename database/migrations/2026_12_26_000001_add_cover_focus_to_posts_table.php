<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * The part of a post's picture that must stay in view.
     *
     * The same picture is shown in frames of different shapes: wide on a
     * card, nearly square at the top of the news page on a small laptop.
     * Each frame cuts the picture to fit. `cover_focus` says where its
     * subject is, as two percentages from the left and from the top
     * ("80% 50%"), and every frame keeps that point in view. Empty means
     * the middle of the picture.
     */
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->string('cover_focus', 12)->nullable()->after('cover_alt_ar');
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropColumn('cover_focus');
        });
    }
};
