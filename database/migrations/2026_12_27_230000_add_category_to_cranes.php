<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('cranes', function (Blueprint $table) {
            // What kind of machine it is: one of klc.fleet.
            $table->string('category', 60)->default('mobile-cranes');
        });
    }

    public function down(): void
    {
        Schema::table('cranes', fn (Blueprint $table) => $table->dropColumn('category'));
    }
};
