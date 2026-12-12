<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tax_codes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('code', 40)->unique();
            $table->string('sac', 16);
            $table->decimal('rate', 5, 2);
            $table->string('component_rule', 40)->default('intra_cgst_sgst_inter_igst');
            $table->string('supply_category', 60)->default('tour_operator');
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->boolean('ca_approved')->default(false);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('place_of_supply_rules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('supply_category', 60);
            $table->string('rule_type', 60); // recipient_state, location_of_supplier, event_location
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->timestamps();
        });

        Schema::create('invoices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('invoice_no', 40)->nullable()->unique();
            $table->string('invoice_type', 20)->default('tax_invoice'); // tax_invoice, bill_of_supply, credit_note
            $table->date('invoice_date');
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->restrictOnDelete();
            $table->foreignUuid('agent_id')->nullable()->constrained('agents')->restrictOnDelete();
            $table->foreignUuid('booking_id')->nullable()->constrained('bookings')->restrictOnDelete();
            $table->string('place_of_supply', 2); // 2-digit state code
            $table->decimal('taxable_total', 14, 2)->default('0.00');
            $table->decimal('tax_total', 14, 2)->default('0.00');
            $table->decimal('grand_total', 14, 2)->default('0.00');
            $table->date('due_date')->nullable();
            $table->string('status', 30)->default('draft'); // draft, posted, partially_paid, paid, overdue, credited, cancelled
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->timestamp('posted_at')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'status', 'invoice_date']);
        });

        Schema::create('invoice_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->string('description', 255);
            $table->string('sac', 16);
            $table->decimal('qty', 10, 2)->default('1.00');
            $table->decimal('rate', 14, 2)->default('0.00');
            $table->decimal('taxable_value', 14, 2)->default('0.00');
            $table->foreignUuid('tax_code_id')->constrained('tax_codes')->restrictOnDelete();
            $table->decimal('cgst', 14, 2)->default('0.00');
            $table->decimal('sgst', 14, 2)->default('0.00');
            $table->decimal('igst', 14, 2)->default('0.00');
            $table->decimal('cess', 14, 2)->default('0.00');
            $table->decimal('total', 14, 2)->default('0.00');
            $table->timestamps();
        });

        Schema::create('purchase_invoices', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vendor_id')->constrained('vendors')->restrictOnDelete();
            $table->string('supplier_invoice_no', 60);
            $table->date('invoice_date');
            $table->decimal('taxable_total', 14, 2)->default('0.00');
            $table->decimal('tax_total', 14, 2)->default('0.00');
            $table->decimal('grand_total', 14, 2)->default('0.00');
            $table->string('itc_status', 20)->default('pending'); // pending, eligible, ineligible
            $table->string('status', 20)->default('draft'); // draft, posted
            $table->foreignUuid('attachment_id')->nullable()->constrained('files')->nullOnDelete();
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->timestamps();

            // X-19: Unique supplier invoice per vendor
            $table->unique(['vendor_id', 'supplier_invoice_no'], 'pi_vendor_inv_unique');
        });

        Schema::create('purchase_invoice_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('purchase_invoice_id')->constrained('purchase_invoices')->cascadeOnDelete();
            $table->string('description', 255);
            $table->decimal('taxable_value', 14, 2)->default('0.00');
            $table->foreignUuid('tax_code_id')->constrained('tax_codes')->restrictOnDelete();
            $table->decimal('cgst', 14, 2)->default('0.00');
            $table->decimal('sgst', 14, 2)->default('0.00');
            $table->decimal('igst', 14, 2)->default('0.00');
            $table->decimal('total', 14, 2)->default('0.00');
            $table->timestamps();
        });

        Schema::create('tax_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('source_type', 40); // invoice, purchase_invoice, credit_note
            $table->uuid('source_id');
            $table->foreignUuid('tax_code_id')->constrained('tax_codes')->restrictOnDelete();
            $table->decimal('taxable_value', 14, 2)->default('0.00');
            $table->decimal('cgst', 14, 2)->default('0.00');
            $table->decimal('sgst', 14, 2)->default('0.00');
            $table->decimal('igst', 14, 2)->default('0.00');
            $table->decimal('cess', 14, 2)->default('0.00');
            $table->boolean('itc_eligible')->default(false);
            $table->decimal('reversal_amount', 14, 2)->default('0.00');
            $table->timestamps();

            $table->index(['source_type', 'source_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tax_transactions');
        Schema::dropIfExists('purchase_invoice_items');
        Schema::dropIfExists('purchase_invoices');
        Schema::dropIfExists('invoice_items');
        Schema::dropIfExists('invoices');
        Schema::dropIfExists('place_of_supply_rules');
        Schema::dropIfExists('tax_codes');
    }
};
