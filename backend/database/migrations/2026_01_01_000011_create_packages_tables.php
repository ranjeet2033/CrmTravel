<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('packages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('package_code', 40)->unique();
            $table->string('name', 200);
            $table->string('category', 30)->default('domestic'); // domestic, international
            $table->unsignedSmallInteger('duration_days')->default(1);
            $table->unsignedSmallInteger('duration_nights')->default(0);
            $table->string('hotel_category', 60)->nullable();
            $table->string('meal_plan', 40)->nullable(); // EP, CP, MAP, AP
            $table->string('status', 20)->default('draft'); // draft, active, inactive
            $table->decimal('markup', 14, 2)->default('0.00');
            $table->decimal('discount', 14, 2)->default('0.00');
            $table->decimal('commission', 14, 2)->default('0.00');
            $table->decimal('selling_price', 14, 2)->default('0.00');
            $table->string('approval_status', 30)->default('pending'); // pending, approved, rejected
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'category', 'status']);
        });

        Schema::create('package_destinations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('package_id')->constrained('packages')->cascadeOnDelete();
            $table->foreignUuid('destination_id')->constrained('destinations')->restrictOnDelete();
            $table->timestamps();

            $table->unique(['package_id', 'destination_id']);
        });

        Schema::create('package_days', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('package_id')->constrained('packages')->cascadeOnDelete();
            $table->unsignedSmallInteger('day_no');
            $table->foreignUuid('destination_id')->nullable()->constrained('destinations')->nullOnDelete();
            $table->foreignUuid('hotel_id')->nullable()->constrained('hotels')->nullOnDelete();
            $table->string('title', 180)->nullable();
            $table->text('sightseeing')->nullable();
            $table->text('activities')->nullable();
            $table->string('meals', 120)->nullable();
            $table->string('transport', 120)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->unique(['package_id', 'day_no']);
        });

        Schema::create('package_services', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('package_id')->constrained('packages')->cascadeOnDelete();
            $table->string('service_type', 60); // hotel, transport, flight, activity, guide, visa, other
            $table->foreignUuid('vendor_id')->nullable()->constrained('vendors')->nullOnDelete();
            $table->string('description', 255);
            $table->decimal('quantity', 10, 2)->default('1.00');
            $table->string('unit', 30)->default('unit'); // room, pax, vehicle, ticket, unit
            $table->unsignedSmallInteger('nights_days')->default(1);
            $table->decimal('unit_cost', 14, 2)->default('0.00');
            $table->uuid('tax_code_id')->nullable(); // TODO(step 11): FK to tax_codes
            $table->string('taxable_treatment', 40)->default('standard'); // standard, exempt, zero_rated
            $table->decimal('total_cost', 14, 2)->default('0.00');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('package_services');
        Schema::dropIfExists('package_days');
        Schema::dropIfExists('package_destinations');
        Schema::dropIfExists('packages');
    }
};
