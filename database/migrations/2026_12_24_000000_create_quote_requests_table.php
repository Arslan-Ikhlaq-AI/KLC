<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quote_requests', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique();
            $table->string('customer_type', 20);
            $table->string('name');
            $table->string('company')->nullable();
            $table->string('phone', 40);
            $table->string('email');
            $table->string('equipment', 60);
            $table->string('duration', 20);
            $table->date('start_date')->nullable();
            $table->string('emirate', 40);
            $table->string('site_location')->nullable();
            $table->decimal('load_tonnes', 8, 2)->nullable();
            $table->boolean('with_operator')->default(false);
            $table->text('message')->nullable();
            $table->string('locale', 5)->default('en');
            $table->string('status', 20)->default('new')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_requests');
    }
};
