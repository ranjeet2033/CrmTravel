<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('booking_no', 40)->unique();
            $table->string('booking_type', 10)->default('B2C'); // B2B, B2C
            $table->foreignUuid('lead_id')->nullable()->constrained('leads')->restrictOnDelete();
            $table->foreignUuid('quotation_id')->nullable()->constrained('quotations')->restrictOnDelete();
            $table->unsignedSmallInteger('accepted_revision')->nullable();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('agent_id')->nullable()->constrained('agents')->restrictOnDelete();
            $table->date('booking_date');
            $table->date('travel_start')->nullable();
            $table->date('travel_end')->nullable();
            $table->json('pax')->nullable();
            $table->decimal('selling_value', 14, 2)->default('0.00');
            $table->decimal('discount', 14, 2)->default('0.00');
            $table->decimal('tax', 14, 2)->default('0.00');
            $table->decimal('total', 14, 2)->default('0.00');
            $table->decimal('advance_required', 14, 2)->default('0.00');
            $table->decimal('advance_received', 14, 2)->default('0.00');
            $table->decimal('balance', 14, 2)->default('0.00');
            $table->foreignUuid('credit_approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('financial_status', 30)->default('awaiting_advance');
            $table->string('operations_status', 30)->default('pending');
            $table->text('special_instructions')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
            $table->softDeletes();

            // X-12: One accepted quotation revision creates at most one booking
            $table->unique(['quotation_id', 'accepted_revision'], 'booking_quote_rev_unique');
            $table->index(['company_id', 'financial_status', 'operations_status']);
        });

        Schema::create('booking_travellers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('traveller_id')->nullable()->constrained('travellers')->nullOnDelete();
            $table->string('full_name', 180);
            $table->date('dob')->nullable();
            $table->string('nationality', 80)->default('Indian');
            $table->string('document_ref_masked', 60)->nullable();
            $table->timestamps();
        });

        Schema::create('booking_services', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('supplier_id')->nullable()->constrained('vendors')->nullOnDelete();
            $table->string('service_type', 60);
            $table->string('description', 255);
            $table->date('service_date')->nullable();
            $table->decimal('cost', 14, 2)->default('0.00');
            $table->decimal('selling_value', 14, 2)->default('0.00');
            $table->uuid('tax_code_id')->nullable(); // TODO(step 11)
            $table->timestamps();
        });

        Schema::create('booking_amendments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->unsignedSmallInteger('amendment_no');
            $table->text('reason');
            $table->json('old_values');
            $table->json('new_values');
            $table->decimal('amount_delta', 14, 2)->default('0.00');
            $table->string('approval_status', 20)->default('pending'); // pending, approved, rejected
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['booking_id', 'amendment_no']);
        });

        Schema::create('booking_cancellations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->unique()->constrained('bookings')->restrictOnDelete();
            $table->text('reason');
            $table->timestamp('cancelled_at');
            $table->decimal('charges', 14, 2)->default('0.00');
            $table->decimal('refund_due', 14, 2)->default('0.00');
            $table->string('status', 20)->default('processed');
            $table->foreignUuid('cancelled_by')->constrained('users')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('booking_payment_schedules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->date('due_date');
            $table->decimal('amount', 14, 2);
            $table->string('status', 20)->default('pending'); // pending, paid, overdue
            $table->timestamps();
        });

        Schema::create('booking_status_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('status_type', 20); // financial, operations
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30);
            $table->foreignUuid('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('remarks')->nullable();
            $table->timestamp('occurred_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_status_history');
        Schema::dropIfExists('booking_payment_schedules');
        Schema::dropIfExists('booking_cancellations');
        Schema::dropIfExists('booking_amendments');
        Schema::dropIfExists('booking_services');
        Schema::dropIfExists('booking_travellers');
        Schema::dropIfExists('bookings');
    }
};
