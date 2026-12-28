<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vehicles', function (Blueprint $table) {
            $table->string('vehicle_code', 30)->nullable()->after('vendor_id');
            $table->string('make_model', 120)->nullable()->after('category');
            $table->string('fuel_type', 20)->default('diesel')->after('capacity'); // petrol, diesel, cng, electric, hybrid
            $table->string('ownership_type', 30)->default('company_owned')->after('fuel_type'); // company_owned, leased, attached
            $table->date('purchase_date')->nullable()->after('ownership_type');
            $table->decimal('purchase_value', 14, 2)->nullable()->after('purchase_date');
            $table->uuid('assigned_driver_id')->nullable()->after('purchase_value')->index();
            $table->date('insurance_expiry')->nullable()->after('assigned_driver_id');
            $table->date('fitness_expiry')->nullable()->after('insurance_expiry');
            $table->date('permit_expiry')->nullable()->after('fitness_expiry');
            $table->date('puc_expiry')->nullable()->after('permit_expiry');
            $table->unsignedInteger('current_odometer')->default(0)->after('puc_expiry');
            $table->string('loan_lender', 120)->nullable()->after('current_odometer');
            $table->decimal('loan_emi_amount', 12, 2)->default('0.00')->after('loan_lender');
            $table->decimal('monthly_fixed_cost', 12, 2)->default('0.00')->after('loan_emi_amount');
            $table->decimal('monthly_depreciation', 12, 2)->default('0.00')->after('monthly_fixed_cost');
            $table->text('notes')->nullable()->after('monthly_depreciation');
        });

        Schema::table('drivers', function (Blueprint $table) {
            $table->string('driver_code', 30)->nullable()->after('vendor_id');
            $table->uuid('user_id')->nullable()->after('driver_code')->index();
            $table->text('address')->nullable()->after('mobile');
            $table->string('emergency_contact', 60)->nullable()->after('address');
            $table->string('licence_class', 40)->nullable()->after('licence_expiry');
            $table->date('joining_date')->nullable()->after('licence_class');
            $table->string('employment_status', 30)->default('active')->after('status'); // active, on_leave, inactive, terminated
            $table->string('salary_type', 20)->default('monthly')->after('employment_status'); // monthly, daily, per_trip, commission
            $table->decimal('salary_rate', 12, 2)->default('0.00')->after('salary_type');
            $table->string('bank_name', 100)->nullable()->after('salary_rate');
            $table->string('bank_ifsc', 20)->nullable()->after('bank_name');
            $table->text('bank_account_no')->nullable()->after('bank_ifsc');
        });

        Schema::create('fleet_trips', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('trip_no', 40);
            $table->foreignUuid('booking_id')->nullable()->constrained('bookings')->nullOnDelete();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('customer_name', 150);
            $table->string('customer_mobile', 30)->nullable();
            $table->string('trip_type', 30)->default('local'); // local, airport, outstation, package
            $table->string('pickup_location', 255);
            $table->string('drop_location', 255);
            $table->dateTime('scheduled_start');
            $table->dateTime('scheduled_end')->nullable();
            $table->foreignUuid('vehicle_id')->nullable()->constrained('vehicles')->nullOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->decimal('agreed_amount', 12, 2)->default('0.00');
            $table->decimal('advance_received', 12, 2)->default('0.00');
            $table->decimal('balance_amount', 12, 2)->default('0.00');
            $table->string('status', 30)->default('pending'); // pending, assigned, accepted, started, completed, cancelled, issue_reported
            $table->unsignedInteger('start_odometer')->nullable();
            $table->unsignedInteger('end_odometer')->nullable();
            $table->unsignedInteger('total_km')->default(0);
            $table->decimal('start_taxi_meter', 10, 2)->nullable();
            $table->decimal('end_taxi_meter', 10, 2)->nullable();
            $table->text('notes')->nullable();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'trip_no']);
            $table->index(['company_id', 'status', 'scheduled_start']);
        });

        Schema::create('fleet_meter_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('fleet_trips')->nullOnDelete();
            $table->date('log_date');
            $table->unsignedInteger('start_odometer');
            $table->unsignedInteger('end_odometer');
            $table->unsignedInteger('distance_km')->default(0);
            $table->decimal('start_taxi_meter', 10, 2)->nullable();
            $table->decimal('end_taxi_meter', 10, 2)->nullable();
            $table->boolean('anomaly_flag')->default(false);
            $table->string('anomaly_note', 255)->nullable();
            $table->string('photo_ref', 255)->nullable();
            $table->uuid('submitted_by')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'vehicle_id', 'log_date']);
        });

        Schema::create('fleet_fuel_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('fleet_trips')->nullOnDelete();
            $table->dateTime('fuel_date');
            $table->string('fuel_station', 150)->nullable();
            $table->string('fuel_type', 20)->default('diesel');
            $table->decimal('quantity_litres', 10, 2);
            $table->decimal('rate_per_unit', 10, 2);
            $table->decimal('total_amount', 12, 2);
            $table->unsignedInteger('odometer_reading');
            $table->boolean('is_full_tank')->default(true);
            $table->string('payment_mode', 30)->default('cash');
            $table->string('receipt_ref', 255)->nullable();
            $table->decimal('mileage_kmpl', 8, 2)->nullable();
            $table->boolean('anomaly_flag')->default(false);
            $table->string('anomaly_note', 255)->nullable();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'vehicle_id', 'fuel_date']);
        });

        Schema::create('fleet_expenses', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->foreignUuid('driver_id')->nullable()->constrained('drivers')->nullOnDelete();
            $table->foreignUuid('trip_id')->nullable()->constrained('fleet_trips')->nullOnDelete();
            $table->date('expense_date');
            $table->string('category', 40); // fuel, engine_oil, tyres, punctures, servicing, spare_parts, repairs, battery, cleaning, parking, toll_tax, challan, insurance, fitness, permit, puc, driver_allowance, misc
            $table->decimal('amount', 12, 2);
            $table->string('description', 255);
            $table->string('payment_mode', 30)->default('cash');
            $table->string('payee_name', 150)->nullable();
            $table->string('receipt_ref', 255)->nullable();
            $table->string('status', 20)->default('pending'); // pending, approved, rejected
            $table->uuid('approved_by')->nullable();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'vehicle_id', 'expense_date']);
        });

        Schema::create('fleet_maintenance_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('vehicle_id')->constrained('vehicles')->cascadeOnDelete();
            $table->date('service_date');
            $table->unsignedInteger('odometer_reading')->default(0);
            $table->string('service_type', 40); // regular_service, oil_change, tyre_replacement, battery, brakes, inspection, repair, compliance_renewal
            $table->string('workshop_name', 150)->nullable();
            $table->text('job_details');
            $table->decimal('parts_cost', 12, 2)->default('0.00');
            $table->decimal('labour_cost', 12, 2)->default('0.00');
            $table->decimal('total_cost', 12, 2)->default('0.00');
            $table->unsignedInteger('downtime_days')->default(0);
            $table->date('next_service_date')->nullable();
            $table->unsignedInteger('next_service_km')->nullable();
            $table->string('status', 20)->default('completed'); // scheduled, in_progress, completed
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'vehicle_id', 'service_date']);
        });

        Schema::create('fleet_driver_settlements', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('driver_id')->constrained('drivers')->cascadeOnDelete();
            $table->string('settlement_no', 40);
            $table->string('period', 20);
            $table->date('settlement_date');
            $table->decimal('base_salary', 12, 2)->default('0.00');
            $table->decimal('trip_commission', 12, 2)->default('0.00');
            $table->decimal('allowances', 12, 2)->default('0.00');
            $table->decimal('expense_reimbursement', 12, 2)->default('0.00');
            $table->decimal('advances_deducted', 12, 2)->default('0.00');
            $table->decimal('cash_collected_deducted', 12, 2)->default('0.00');
            $table->decimal('other_deductions', 12, 2)->default('0.00');
            $table->decimal('net_payable', 12, 2)->default('0.00');
            $table->string('payment_mode', 30)->default('bank_transfer');
            $table->string('status', 20)->default('draft'); // draft, paid
            $table->text('notes')->nullable();
            $table->uuid('created_by')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'settlement_no']);
            $table->index(['company_id', 'driver_id', 'period']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fleet_driver_settlements');
        Schema::dropIfExists('fleet_maintenance_logs');
        Schema::dropIfExists('fleet_expenses');
        Schema::dropIfExists('fleet_fuel_logs');
        Schema::dropIfExists('fleet_meter_logs');
        Schema::dropIfExists('fleet_trips');

        Schema::table('drivers', function (Blueprint $table) {
            $table->dropColumn([
                'driver_code', 'user_id', 'address', 'emergency_contact', 'licence_class',
                'joining_date', 'employment_status', 'salary_type', 'salary_rate',
                'bank_name', 'bank_ifsc', 'bank_account_no',
            ]);
        });

        Schema::table('vehicles', function (Blueprint $table) {
            $table->dropColumn([
                'vehicle_code', 'make_model', 'fuel_type', 'ownership_type', 'purchase_date',
                'purchase_value', 'assigned_driver_id', 'insurance_expiry', 'fitness_expiry',
                'permit_expiry', 'puc_expiry', 'current_odometer', 'loan_lender',
                'loan_emi_amount', 'monthly_fixed_cost', 'monthly_depreciation', 'notes',
            ]);
        });
    }
};
