<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->string('name', 120)->nullable()->after('employee_code');
            $table->string('mobile', 30)->nullable()->after('name');
            $table->string('email', 160)->nullable()->after('mobile');
            $table->uuid('manager_id')->nullable()->index()->after('designation');
            $table->string('team', 80)->nullable()->after('manager_id');
            $table->date('joining_date')->nullable()->after('team');
            $table->string('crm_role', 60)->nullable()->after('joining_date');
            $table->text('restricted_personal_notes')->nullable()->after('crm_role');
        });

        Schema::create('attendance', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('employee_id')->index();
            $table->date('attendance_date')->index();
            $table->string('status', 20); // present | absent | half_day | leave | holiday
            $table->string('remarks', 255)->nullable();
            $table->uuid('marked_by')->nullable();
            $table->timestamps();

            $table->unique(['employee_id', 'attendance_date']);
            $table->foreign('employee_id')->references('id')->on('employees')->restrictOnDelete();
        });

        Schema::create('leave_types', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('code', 30)->unique();
            $table->string('name', 80);
            $table->integer('annual_quota')->default(12);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('leave_requests', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('employee_id')->index();
            $table->uuid('leave_type_id')->index();
            $table->date('from_date');
            $table->date('to_date');
            $table->decimal('days_count', 5, 1)->default('1.0');
            $table->string('reason', 500);
            $table->string('status', 20)->default('pending'); // pending | approved | rejected
            $table->uuid('approved_by')->nullable();
            $table->string('remarks', 255)->nullable();
            $table->timestamps();

            $table->foreign('employee_id')->references('id')->on('employees')->restrictOnDelete();
            $table->foreign('leave_type_id')->references('id')->on('leave_types')->restrictOnDelete();
        });

        Schema::create('sales_targets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('employee_id')->index();
            $table->string('period', 30)->index(); // e.g. 2026-08
            $table->string('target_type', 30); // revenue | bookings_count | leads_converted
            $table->decimal('target_value', 14, 2);
            $table->decimal('achieved_value', 14, 2)->default('0.00');
            $table->timestamps();

            $table->foreign('employee_id')->references('id')->on('employees')->restrictOnDelete();
        });

        Schema::create('attribution_rules', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('rule_key', 60)->unique();
            $table->string('name', 120);
            $table->boolean('is_active')->default(true);
            $table->json('config_json')->nullable();
            $table->timestamps();
        });

        Schema::create('performance_snapshots', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('employee_id')->index();
            $table->string('period', 30);
            $table->integer('leads_assigned')->default(0);
            $table->integer('leads_converted')->default(0);
            $table->integer('bookings_count')->default(0);
            $table->decimal('attributed_revenue', 14, 2)->default('0.00');
            $table->timestamp('computed_at');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('performance_snapshots');
        Schema::dropIfExists('attribution_rules');
        Schema::dropIfExists('sales_targets');
        Schema::dropIfExists('leave_requests');
        Schema::dropIfExists('leave_types');
        Schema::dropIfExists('attendance');
        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn(['name', 'mobile', 'email', 'manager_id', 'team', 'joining_date', 'crm_role', 'restricted_personal_notes']);
        });
    }
};
