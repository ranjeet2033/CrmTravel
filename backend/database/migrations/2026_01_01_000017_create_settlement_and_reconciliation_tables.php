<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('bank_accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('account_id')->nullable()->index();
            $table->string('bank_name', 120);
            $table->string('account_name', 120);
            $table->text('account_number'); // encrypted
            $table->string('account_number_last4', 4);
            $table->string('ifsc', 20);
            $table->string('branch', 120)->nullable();
            $table->decimal('opening_balance', 14, 2)->default('0.00');
            $table->string('status', 20)->default('active');
            $table->timestamps();
        });

        Schema::create('receipts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('receipt_no', 50)->unique();
            $table->date('receipt_date')->index();
            $table->string('party_type', 20); // customer | agent
            $table->uuid('party_id')->index();
            $table->uuid('booking_id')->nullable()->index();
            $table->decimal('amount', 14, 2);
            $table->decimal('unallocated_amount', 14, 2);
            $table->string('mode', 30); // cash | bank_transfer | upi | cheque | card | gateway
            $table->uuid('bank_account_id')->nullable()->index();
            $table->string('gateway_ref', 100)->nullable()->unique();
            $table->boolean('is_advance')->default(false);
            $table->string('status', 20)->default('posted');
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->uuid('created_by')->index();
            $table->timestamps();
        });

        Schema::create('receipt_allocations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('receipt_id')->index();
            $table->uuid('invoice_id')->index();
            $table->decimal('allocated_amount', 14, 2);
            $table->uuid('allocated_by');
            $table->timestamp('allocated_at');
            $table->timestamps();

            $table->foreign('receipt_id')->references('id')->on('receipts')->restrictOnDelete();
            $table->foreign('invoice_id')->references('id')->on('invoices')->restrictOnDelete();
        });

        Schema::create('payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('payment_no', 50)->unique();
            $table->date('payment_date')->index();
            $table->uuid('vendor_id')->index();
            $table->uuid('booking_id')->nullable()->index();
            $table->decimal('amount', 14, 2);
            $table->decimal('unallocated_amount', 14, 2);
            $table->string('mode', 30);
            $table->uuid('bank_account_id')->nullable()->index();
            $table->string('reference', 100)->nullable();
            $table->boolean('is_approved_advance')->default(false);
            $table->uuid('approved_by')->nullable();
            $table->string('status', 20)->default('posted');
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->uuid('created_by')->index();
            $table->timestamps();

            $table->foreign('vendor_id')->references('id')->on('vendors')->restrictOnDelete();
        });

        Schema::create('payment_allocations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('payment_id')->index();
            $table->uuid('purchase_invoice_id')->index();
            $table->decimal('allocated_amount', 14, 2);
            $table->uuid('allocated_by');
            $table->timestamp('allocated_at');
            $table->timestamps();

            $table->foreign('payment_id')->references('id')->on('payments')->restrictOnDelete();
            $table->foreign('purchase_invoice_id')->references('id')->on('purchase_invoices')->restrictOnDelete();
        });

        Schema::create('credit_debit_notes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('note_no', 50)->unique();
            $table->string('note_type', 20); // credit_note | debit_note
            $table->date('note_date')->index();
            $table->string('party_type', 20); // customer | agent | vendor
            $table->uuid('party_id')->index();
            $table->uuid('original_invoice_id')->nullable()->index();
            $table->uuid('original_purchase_invoice_id')->nullable()->index();
            $table->string('reason', 500);
            $table->uuid('tax_code_id')->nullable()->index();
            $table->decimal('taxable_value', 14, 2);
            $table->decimal('tax_amount', 14, 2)->default('0.00');
            $table->decimal('cgst', 14, 2)->default('0.00');
            $table->decimal('sgst', 14, 2)->default('0.00');
            $table->decimal('igst', 14, 2)->default('0.00');
            $table->decimal('total', 14, 2);
            $table->string('status', 20)->default('posted');
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->uuid('created_by')->index();
            $table->timestamps();
        });

        Schema::create('refunds', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('booking_id')->index();
            $table->string('party_type', 20);
            $table->uuid('party_id')->nullable()->index();
            $table->decimal('amount', 14, 2);
            $table->string('reason', 500);
            $table->string('mode', 30)->default('bank_transfer');
            $table->uuid('bank_account_id')->nullable()->index();
            $table->string('status', 20)->default('pending'); // pending | approved | rejected
            $table->uuid('requested_by');
            $table->uuid('approved_by')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->uuid('journal_entry_id')->nullable()->index();
            $table->timestamps();

            $table->foreign('booking_id')->references('id')->on('bookings')->restrictOnDelete();
        });

        Schema::create('bank_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('bank_account_id')->index();
            $table->date('txn_date')->index();
            $table->string('narration', 255);
            $table->decimal('amount', 14, 2);
            $table->string('direction', 10); // credit | debit
            $table->string('bank_ref', 100)->nullable();
            $table->string('match_status', 25)->default('unmatched'); // unmatched | partially_matched | matched
            $table->timestamps();

            $table->foreign('bank_account_id')->references('id')->on('bank_accounts')->restrictOnDelete();
        });

        Schema::create('bank_matches', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('bank_transaction_id')->index();
            $table->uuid('journal_line_id')->index();
            $table->decimal('matched_amount', 14, 2);
            $table->uuid('matched_by');
            $table->timestamp('matched_at');
            $table->timestamps();

            $table->foreign('bank_transaction_id')->references('id')->on('bank_transactions')->restrictOnDelete();
            $table->foreign('journal_line_id')->references('id')->on('journal_lines')->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bank_matches');
        Schema::dropIfExists('bank_transactions');
        Schema::dropIfExists('refunds');
        Schema::dropIfExists('credit_debit_notes');
        Schema::dropIfExists('payment_allocations');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('receipt_allocations');
        Schema::dropIfExists('receipts');
        Schema::dropIfExists('bank_accounts');
    }
};
