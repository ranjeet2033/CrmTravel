<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('booking_service_id')->nullable()->constrained('booking_services')->nullOnDelete();
            $table->foreignUuid('supplier_id')->nullable()->constrained('vendors')->nullOnDelete();
            $table->foreignUuid('hotel_id')->nullable()->constrained('hotels')->nullOnDelete();
            $table->string('room_type', 100)->nullable();
            $table->date('check_in');
            $table->date('check_out');
            $table->unsignedSmallInteger('rooms')->default(1);
            $table->string('meal_plan', 40)->nullable();
            $table->json('guest_names')->nullable();
            $table->decimal('rate', 14, 2)->default('0.00');
            $table->string('confirmation_no', 80)->nullable();
            $table->string('status', 20)->default('draft'); // draft, requested, confirmed, rejected, cancelled, completed
            $table->timestamp('confirmed_at')->nullable();
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });

        Schema::create('transport_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->string('vehicle_category', 60);
            $table->foreignUuid('vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->foreignUuid('supplier_id')->nullable()->constrained('vendors')->nullOnDelete();
            $table->string('pickup', 200);
            $table->string('drop', 200);
            $table->timestamp('start_at');
            $table->timestamp('end_at');
            $table->decimal('agreed_cost', 14, 2)->default('0.00');
            $table->timestamps();

            $table->index(['driver_id', 'start_at', 'end_at']);
            $table->index(['vehicle_id', 'start_at', 'end_at']);
        });

        Schema::create('operation_tasks', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->string('task', 200);
            $table->timestamp('due_at')->nullable();
            $table->string('priority', 20)->default('medium'); // low, medium, high, urgent
            $table->string('status', 20)->default('pending'); // pending, in_progress, completed, cancelled
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['booking_id', 'status']);
        });

        Schema::create('vouchers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->foreignUuid('reservation_id')->nullable()->constrained('reservations')->nullOnDelete();
            $table->string('voucher_no', 40)->unique();
            $table->string('voucher_type', 40)->default('hotel'); // hotel, transport, activity, package
            $table->foreignUuid('file_id')->nullable()->constrained('files')->nullOnDelete();
            $table->timestamp('issued_at')->useCurrent();
            $table->string('status', 20)->default('issued'); // issued, cancelled
            $table->timestamps();
        });

        Schema::create('booking_expenses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('booking_id')->nullable()->constrained('bookings')->restrictOnDelete();
            $table->string('overhead_account', 80)->nullable();
            $table->foreignUuid('vendor_id')->nullable()->constrained('vendors')->nullOnDelete();
            $table->string('expense_type', 80);
            $table->decimal('amount', 14, 2);
            $table->uuid('tax_code_id')->nullable(); // TODO(step 11)
            $table->foreignUuid('attachment_id')->nullable()->constrained('files')->nullOnDelete();
            $table->string('itc_review_status', 20)->default('pending'); // pending, eligible, ineligible
            $table->timestamps();
        });

        Schema::create('tour_completions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('booking_id')->unique()->constrained('bookings')->restrictOnDelete();
            $table->text('remarks')->nullable();
            $table->json('checks')->nullable();
            $table->foreignUuid('completed_by')->constrained('users')->restrictOnDelete();
            $table->timestamp('completed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tour_completions');
        Schema::dropIfExists('booking_expenses');
        Schema::dropIfExists('vouchers');
        Schema::dropIfExists('operation_tasks');
        Schema::dropIfExists('transport_assignments');
        Schema::dropIfExists('reservations');
    }
};
