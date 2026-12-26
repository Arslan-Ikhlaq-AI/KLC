<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Pages opened by visitors who allowed statistics cookies. No name,
     * address or IP is kept: only a random number from their cookie.
     */
    public function up(): void
    {
        Schema::create('page_views', function (Blueprint $table) {
            $table->id();
            $table->string('visitor', 40)->index();
            // The day in Dubai, so days can be counted without time zones.
            $table->date('day')->index();
            $table->string('path', 190);
            $table->string('locale', 5);
            // The other site the visit came from, on its first page only.
            $table->string('referrer', 120)->nullable();
            $table->string('device', 10);
            $table->timestamp('created_at')->nullable();
        });

        Schema::table('quote_requests', function (Blueprint $table) {
            // The advert or campaign that brought the customer, if they
            // allowed marketing cookies: "google / cpc / dubai-cranes".
            $table->string('source', 190)->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_views');
        Schema::table('quote_requests', fn (Blueprint $table) => $table->dropColumn('source'));
    }
};
