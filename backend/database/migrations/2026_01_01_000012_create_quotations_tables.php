<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('quotation_no', 40);
            $table->unsignedSmallInteger('revision_no')->default(1);
            $table->foreignUuid('lead_id')->nullable()->constrained('leads')->restrictOnDelete();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('agent_id')->nullable()->constrained('agents')->restrictOnDelete();
            $table->foreignUuid('package_id')->nullable()->constrained('packages')->nullOnDelete();
            $table->date('issue_date');
            $table->date('valid_until');
            $table->string('status', 30)->default('draft');
            $table->date('travel_start')->nullable();
            $table->date('travel_end')->nullable();
            $table->json('pax_snapshot')->nullable();
            $table->decimal('subtotal', 14, 2)->default('0.00');
            $table->decimal('discount_total', 14, 2)->default('0.00');
            $table->decimal('taxable_total', 14, 2)->default('0.00');
            $table->decimal('tax_total', 14, 2)->default('0.00');
            $table->decimal('grand_total', 14, 2)->default('0.00');
            $table->text('terms')->nullable();
            $table->text('inclusions')->nullable();
            $table->text('exclusions')->nullable();
            $table->json('payment_schedule')->nullable();
            $table->text('cancellation_policy')->nullable();
            $table->foreignUuid('prepared_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('approver_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('accepted_at')->nullable();
            $table->unsignedSmallInteger('accepted_revision')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['quotation_no', 'revision_no']);
            $table->index(['company_id', 'status']);
        });

        Schema::create('quotation_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('quotation_id')->constrained('quotations')->cascadeOnDelete();
            $table->string('service_type', 60);
            $table->string('description', 255);
            $table->decimal('qty', 10, 2)->default('1.00');
            $table->decimal('unit_rate', 14, 2)->default('0.00');
            $table->decimal('discount', 14, 2)->default('0.00');
            $table->decimal('taxable_value', 14, 2)->default('0.00');
            $table->uuid('tax_code_id')->nullable(); // TODO(step 11)
            $table->decimal('tax_amount', 14, 2)->default('0.00');
            $table->decimal('total', 14, 2)->default('0.00');
            $table->decimal('cost_snapshot', 14, 2)->default('0.00');
            $table->timestamps();
        });

        Schema::create('quotation_approvals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('quotation_id')->constrained('quotations')->cascadeOnDelete();
            $table->unsignedSmallInteger('revision_no');
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('approver_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status', 20)->default('pending'); // pending, approved, rejected
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('quotation_events', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('quotation_id')->constrained('quotations')->cascadeOnDelete();
            $table->string('event_type', 40); // sent, viewed, accepted, rejected, revised, withdrawn, extended
            $table->foreignUuid('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->json('metadata')->nullable();
            $table->timestamp('occurred_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quotation_events');
        Schema::dropIfExists('quotation_approvals');
        Schema::dropIfExists('quotation_items');
        Schema::dropIfExists('quotations');
    }
};
