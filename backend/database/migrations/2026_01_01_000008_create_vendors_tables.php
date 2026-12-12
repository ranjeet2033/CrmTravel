<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendors', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('vendor_code', 40)->unique();
            $table->string('name', 200);
            $table->string('category', 60); // hotel, transport, airline, dmc, activity, guide
            $table->string('contact', 150);
            $table->string('mobile', 20);
            $table->string('email', 191)->nullable();
            $table->text('address')->nullable();
            $table->string('gstin', 15)->nullable()->unique();
            $table->string('pan', 10)->nullable();
            $table->text('bank_ref')->nullable(); // Laravel encrypted cast at rest
            $table->string('ifsc', 11)->nullable();
            $table->string('payment_terms', 120)->nullable();
            $table->string('kyc_status', 30)->default('pending'); // pending, verified, approved
            $table->string('status', 20)->default('active'); // active, inactive, blocked
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'category', 'status']);
        });

        Schema::create('vendor_rates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->string('service', 120);
            $table->decimal('rate', 14, 2);
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->timestamps();

            $table->index(['vendor_id', 'service', 'effective_from', 'effective_to'], 'vr_vendor_svc_dates_idx');
        });

        Schema::create('vendor_bank_changes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->string('old_bank_masked', 60)->nullable();
            $table->string('new_bank_masked', 60);
            $table->text('new_bank_ref_encrypted');
            $table->string('old_ifsc', 11)->nullable();
            $table->string('new_ifsc', 11);
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('verified_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->foreignUuid('approval_id')->nullable()->constrained('approvals')->nullOnDelete();
            $table->string('status', 20)->default('pending'); // pending, approved, rejected
            $table->timestamps();
        });

        Schema::create('vendor_performance', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->cascadeOnDelete();
            $table->unsignedInteger('service_confirmations')->default(0);
            $table->unsignedInteger('incidents')->default(0);
            $table->decimal('rating', 3, 2)->default('5.00');
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendor_performance');
        Schema::dropIfExists('vendor_bank_changes');
        Schema::dropIfExists('vendor_rates');
        Schema::dropIfExists('vendors');
    }
};
