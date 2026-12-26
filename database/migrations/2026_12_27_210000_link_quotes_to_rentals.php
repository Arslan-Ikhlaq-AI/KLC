<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quote_requests', function (Blueprint $table) {
            // The price KLC offered, in AED, for a day, a week or a month.
            $table->decimal('quoted_rate', 12, 2)->nullable();
            $table->string('quoted_period', 10)->nullable();
        });

        Schema::table('rentals', function (Blueprint $table) {
            $table->foreignId('quote_request_id')->nullable()->constrained()->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('rentals', fn (Blueprint $table) => $table->dropConstrainedForeignId('quote_request_id'));
        Schema::table('quote_requests', fn (Blueprint $table) => $table->dropColumn(['quoted_rate', 'quoted_period']));
    }
};
