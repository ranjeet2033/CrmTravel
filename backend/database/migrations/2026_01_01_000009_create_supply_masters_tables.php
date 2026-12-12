<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('destinations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->uuid('parent_destination_id')->nullable()->index();
            $table->string('name', 120);
            $table->string('state_country_label', 120);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['company_id', 'parent_destination_id', 'name'], 'dest_scope_name_unique');
        });

        Schema::create('hotels', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->restrictOnDelete();
            $table->foreignUuid('destination_id')->nullable()->constrained('destinations')->nullOnDelete();
            $table->string('name', 180);
            $table->string('category', 40)->default('4_star'); // 3_star, 4_star, 5_star, resort, boutique
            $table->text('address')->nullable();
            $table->string('contact', 150)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('vehicles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->restrictOnDelete();
            $table->string('category', 60); // sedan, suv, tempo_traveller, coach
            $table->string('registration_no', 30)->unique();
            $table->unsignedInteger('capacity')->default(4);
            $table->string('status', 20)->default('active'); // active, maintenance, inactive
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('drivers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->restrictOnDelete();
            $table->string('name', 150);
            $table->string('mobile', 20);
            $table->text('licence_ref'); // Laravel encrypted cast at rest
            $table->date('licence_expiry');
            $table->string('status', 20)->default('active'); // active, inactive, suspended
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('lead_sources', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('name', 80);
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['company_id', 'name']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_sources');
        Schema::dropIfExists('drivers');
        Schema::dropIfExists('vehicles');
        Schema::dropIfExists('hotels');
        Schema::dropIfExists('destinations');
    }
};
