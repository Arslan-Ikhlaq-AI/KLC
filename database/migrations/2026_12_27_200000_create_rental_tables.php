<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cranes', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            // The plate or fleet number that tells two like cranes apart.
            $table->string('number', 60)->nullable()->unique();
            $table->unsignedInteger('tonnes')->nullable();
            // The usual prices in AED, offered when it is rented out.
            $table->decimal('daily_rate', 12, 2)->nullable();
            $table->decimal('weekly_rate', 12, 2)->nullable();
            $table->decimal('monthly_rate', 12, 2)->nullable();
            $table->string('condition', 20)->default('ready');
            $table->text('notes')->nullable();
            $table->boolean('is_sample')->default(false);
            $table->timestamps();
        });

        Schema::create('customers', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->string('company', 160)->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('email', 190)->nullable()->index();
            $table->text('notes')->nullable();
            $table->boolean('is_sample')->default(false);
            $table->timestamps();
        });

        Schema::create('rentals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('crane_id')->constrained()->restrictOnDelete();
            $table->foreignId('customer_id')->constrained()->restrictOnDelete();
            $table->decimal('rate', 12, 2);
            $table->string('period', 10);
            $table->date('starts_on')->index();
            // When it should come back, and when it did.
            $table->date('due_on')->nullable();
            $table->date('returned_on')->nullable()->index();
            $table->string('site', 160)->nullable();
            $table->text('notes')->nullable();
            $table->boolean('is_sample')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rentals');
        Schema::dropIfExists('customers');
        Schema::dropIfExists('cranes');
    }
};
