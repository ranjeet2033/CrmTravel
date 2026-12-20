<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('vendor_rates', function (Blueprint $table) {
            $table->foreignUuid('hotel_id')->nullable()->after('vendor_id')->constrained('hotels')->nullOnDelete();
            $table->string('room_category', 100)->nullable()->after('hotel_id');
            $table->string('meal_plan', 20)->nullable()->after('room_category'); // EP, CP, MAP, AP
            $table->decimal('extra_person_rate', 14, 2)->default('0.00')->after('rate');
            $table->decimal('child_with_bed_rate', 14, 2)->default('0.00')->after('extra_person_rate');
            $table->decimal('child_without_bed_rate', 14, 2)->default('0.00')->after('child_with_bed_rate');

            $table->index(['company_id', 'hotel_id', 'room_category', 'meal_plan'], 'vr_hotel_room_plan_idx');
        });

        Schema::table('package_services', function (Blueprint $table) {
            $table->foreignUuid('hotel_id')->nullable()->after('vendor_id')->constrained('hotels')->nullOnDelete();
            $table->foreignUuid('vendor_rate_id')->nullable()->after('hotel_id')->constrained('vendor_rates')->nullOnDelete();
            $table->string('room_category', 100)->nullable()->after('description');
            $table->string('meal_plan', 20)->nullable()->after('room_category');
            $table->unsignedSmallInteger('extra_persons')->default(0)->after('nights_days');
            $table->decimal('extra_person_rate', 14, 2)->default('0.00')->after('unit_cost');
            $table->unsignedSmallInteger('children_no_bed')->default(0)->after('extra_person_rate');
            $table->decimal('child_without_bed_rate', 14, 2)->default('0.00')->after('children_no_bed');
        });

        Schema::table('quotation_items', function (Blueprint $table) {
            $table->foreignUuid('vendor_id')->nullable()->after('hotel_option')->constrained('vendors')->nullOnDelete();
            $table->foreignUuid('hotel_id')->nullable()->after('vendor_id')->constrained('hotels')->nullOnDelete();
            $table->foreignUuid('vendor_rate_id')->nullable()->after('hotel_id')->constrained('vendor_rates')->nullOnDelete();
            $table->unsignedSmallInteger('rooms')->default(1)->after('qty');
            $table->unsignedSmallInteger('nights')->default(1)->after('rooms');
            $table->decimal('room_rate', 14, 2)->default('0.00')->after('net_cost');
            $table->unsignedSmallInteger('extra_persons')->default(0)->after('room_rate');
            $table->decimal('extra_person_rate', 14, 2)->default('0.00')->after('extra_persons');
            $table->unsignedSmallInteger('children_no_bed')->default(0)->after('extra_person_rate');
            $table->decimal('child_without_bed_rate', 14, 2)->default('0.00')->after('children_no_bed');
        });
    }

    public function down(): void
    {
        Schema::table('quotation_items', function (Blueprint $table) {
            $table->dropConstrainedForeignId('vendor_rate_id');
            $table->dropConstrainedForeignId('hotel_id');
            $table->dropConstrainedForeignId('vendor_id');
            $table->dropColumn([
                'rooms',
                'nights',
                'room_rate',
                'extra_persons',
                'extra_person_rate',
                'children_no_bed',
                'child_without_bed_rate',
            ]);
        });

        Schema::table('package_services', function (Blueprint $table) {
            $table->dropConstrainedForeignId('vendor_rate_id');
            $table->dropConstrainedForeignId('hotel_id');
            $table->dropColumn([
                'room_category',
                'meal_plan',
                'extra_persons',
                'extra_person_rate',
                'children_no_bed',
                'child_without_bed_rate',
            ]);
        });

        Schema::table('vendor_rates', function (Blueprint $table) {
            $table->dropIndex('vr_hotel_room_plan_idx');
            $table->dropConstrainedForeignId('hotel_id');
            $table->dropColumn([
                'room_category',
                'meal_plan',
                'extra_person_rate',
                'child_with_bed_rate',
                'child_without_bed_rate',
            ]);
        });
    }
};
