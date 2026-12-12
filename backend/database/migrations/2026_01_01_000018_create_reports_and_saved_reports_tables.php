<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('saved_reports', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('user_id')->index();
            $table->string('report_key', 60)->index();
            $table->string('name', 120);
            $table->json('filters_json')->nullable();
            $table->timestamps();
        });

        Schema::create('report_definitions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('key', 60)->unique();
            $table->string('name', 120);
            $table->string('category', 40)->default('operational');
            $table->json('filters_json')->nullable();
            $table->text('calculation_definition');
            $table->timestamps();
        });

        Schema::table('bookings', function (Blueprint $table) {
            $table->index(['booking_date', 'operations_status'], 'idx_bookings_date_ops');
            $table->index(['travel_start', 'operations_status'], 'idx_bookings_travel_ops');
        });

        Schema::table('leads', function (Blueprint $table) {
            $table->index(['status', 'owner_user_id'], 'idx_leads_status_owner');
        });

        Schema::table('invoices', function (Blueprint $table) {
            $table->index(['due_date', 'status'], 'idx_invoices_due_status');
        });

        Schema::table('journal_lines', function (Blueprint $table) {
            $table->index(['account_id', 'booking_id'], 'idx_jlines_acc_booking');
        });
    }

    public function down(): void
    {
        Schema::table('journal_lines', fn (Blueprint $t) => $t->dropIndex('idx_jlines_acc_booking'));
        Schema::table('invoices', fn (Blueprint $t) => $t->dropIndex('idx_invoices_due_status'));
        Schema::table('leads', fn (Blueprint $t) => $t->dropIndex('idx_leads_status_owner'));
        Schema::table('bookings', function (Blueprint $t) {
            $t->dropIndex('idx_bookings_date_ops');
            $t->dropIndex('idx_bookings_travel_ops');
        });
        Schema::dropIfExists('report_definitions');
        Schema::dropIfExists('saved_reports');
    }
};
