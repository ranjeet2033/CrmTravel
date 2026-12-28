<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->uuid('photo_file_id')->nullable()->after('notes');
            $table->json('documents_json')->nullable()->after('photo_file_id');
        });

        Schema::table('drivers', function (Blueprint $table) {
            $table->text('identity_ref')->nullable()->after('emergency_contact');
            $table->uuid('photo_file_id')->nullable()->after('identity_ref');
        });

        Schema::table('fleet_trips', function (Blueprint $table) {
            $table->text('issue_note')->nullable()->after('notes');
        });

        Schema::table('fleet_fuel_logs', function (Blueprint $table) {
            $table->boolean('duplicate_flag')->default(false)->after('anomaly_flag');
            $table->uuid('journal_entry_id')->nullable()->after('created_by')->index();
        });

        Schema::table('fleet_expenses', function (Blueprint $table) {
            $table->uuid('journal_entry_id')->nullable()->after('approved_by')->index();
        });

        Schema::table('fleet_driver_settlements', function (Blueprint $table) {
            $table->uuid('journal_entry_id')->nullable()->after('notes')->index();
        });

        Schema::create('fleet_driver_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('driver_id')->constrained('drivers')->cascadeOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('fleet_trips')->nullOnDelete();
            $table->date('txn_date');
            $table->string('txn_type', 40); // advance_given, cash_collected, reimbursement, deduction, salary_paid
            $table->decimal('amount', 12, 2);
            $table->string('payment_mode', 30)->default('cash');
            $table->string('notes', 500)->nullable();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'driver_id', 'txn_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fleet_driver_transactions');

        Schema::table('fleet_driver_settlements', function (Blueprint $table) {
            $table->dropColumn('journal_entry_id');
        });
        Schema::table('fleet_expenses', function (Blueprint $table) {
            $table->dropColumn('journal_entry_id');
        });
        Schema::table('fleet_fuel_logs', function (Blueprint $table) {
            $table->dropColumn(['duplicate_flag', 'journal_entry_id']);
        });
        Schema::table('fleet_trips', function (Blueprint $table) {
            $table->dropColumn('issue_note');
        });
        Schema::table('drivers', function (Blueprint $table) {
            $table->dropColumn(['identity_ref', 'photo_file_id']);
        });
        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropColumn(['photo_file_id', 'documents_json']);
        });
    }
};
