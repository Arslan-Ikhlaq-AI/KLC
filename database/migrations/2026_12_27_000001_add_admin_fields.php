<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('is_admin')->default(false);
        });

        Schema::table('quote_requests', function (Blueprint $table) {
            // Notes for staff. The customer never sees them.
            $table->text('notes')->nullable();
            // When the request was emailed to staff, or why it was not.
            $table->timestamp('emailed_at')->nullable();
            $table->string('email_error', 500)->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_admin'));
        Schema::table('quote_requests', fn (Blueprint $table) => $table->dropColumn(['notes', 'emailed_at', 'email_error']));
    }
};
