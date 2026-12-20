<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vendor_rates', function (Blueprint $table) {
            $table->string('rate_type', 20)->default('general')->after('vendor_id'); // hotel, transport, activity, general
            $table->string('vehicle_category', 100)->nullable()->after('meal_plan');
            $table->string('activity_name', 120)->nullable()->after('vehicle_category');
            $table->string('season_name', 60)->nullable()->after('activity_name');
            $table->string('pricing_unit', 30)->nullable()->after('season_name'); // per_night, per_day, per_trip, per_person, per_unit
            $table->decimal('child_rate', 14, 2)->default('0.00')->after('rate');

            $table->index(['company_id', 'rate_type', 'effective_from', 'effective_to'], 'vr_type_dates_idx');
        });

        DB::table('vendor_rates')
            ->whereNotNull('room_category')
            ->update(['rate_type' => 'hotel', 'pricing_unit' => 'per_night']);

        Schema::table('package_services', function (Blueprint $table) {
            $table->string('vehicle_category', 100)->nullable()->after('meal_plan');
            $table->string('season_name', 60)->nullable()->after('vehicle_category');
            $table->unsignedSmallInteger('child_count')->default(0)->after('children_no_bed');
            $table->decimal('child_rate', 14, 2)->default('0.00')->after('child_without_bed_rate');
        });

        Schema::table('quotation_items', function (Blueprint $table) {
            $table->string('vehicle_category', 100)->nullable()->after('room_type');
            $table->string('season_name', 60)->nullable()->after('vehicle_category');
            $table->unsignedSmallInteger('adult_count')->default(0)->after('extra_persons');
            $table->unsignedSmallInteger('child_count')->default(0)->after('children_no_bed');
            $table->decimal('child_rate', 14, 2)->default('0.00')->after('child_without_bed_rate');
        });
    }

    public function down(): void
    {
        Schema::table('quotation_items', function (Blueprint $table) {
            $table->dropColumn(['vehicle_category', 'season_name', 'adult_count', 'child_count', 'child_rate']);
        });

        Schema::table('package_services', function (Blueprint $table) {
            $table->dropColumn(['vehicle_category', 'season_name', 'child_count', 'child_rate']);
        });

        Schema::table('vendor_rates', function (Blueprint $table) {
            $table->dropIndex('vr_type_dates_idx');
            $table->dropColumn(['rate_type', 'vehicle_category', 'activity_name', 'season_name', 'pricing_unit', 'child_rate']);
        });
    }
};
