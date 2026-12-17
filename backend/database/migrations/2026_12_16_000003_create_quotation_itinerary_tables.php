<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('quotations', function (Blueprint $table) {
            $table->string('title', 200)->nullable()->after('package_id');
            $table->string('destinations_route', 255)->nullable()->after('title');
            $table->string('cover_photo_url', 255)->nullable()->after('destinations_route');
            $table->string('pricing_mode', 20)->default('total')->after('grand_total');
            $table->string('gst_mode', 20)->default('on_total')->after('pricing_mode');
            $table->decimal('base_markup_percent', 8, 2)->default('0.00')->after('gst_mode');
            $table->decimal('extra_markup', 14, 2)->default('0.00')->after('base_markup_percent');
            $table->decimal('cgst_percent', 6, 2)->default('0.00')->after('extra_markup');
            $table->decimal('sgst_percent', 6, 2)->default('0.00')->after('cgst_percent');
            $table->decimal('igst_percent', 6, 2)->default('5.00')->after('sgst_percent');
            $table->decimal('tcs_percent', 6, 2)->default('0.00')->after('igst_percent');
            $table->string('currency', 10)->default('INR')->after('tcs_percent');
            $table->unsignedTinyInteger('selected_option')->default(1)->after('currency');
            $table->string('early_bird_offer', 255)->nullable()->after('selected_option');
        });

        Schema::table('quotation_items', function (Blueprint $table) {
            $table->unsignedSmallInteger('day_no')->nullable()->after('quotation_id');
            $table->date('event_date')->nullable()->after('day_no');
            $table->unsignedTinyInteger('hotel_option')->default(0)->after('event_date');
            $table->decimal('net_cost', 14, 2)->default('0.00')->after('unit_rate');
            $table->decimal('markup_percent', 8, 2)->default('0.00')->after('net_cost');
            $table->string('meal_plan', 40)->nullable()->after('markup_percent');
            $table->string('room_type', 100)->nullable()->after('meal_plan');
            $table->unsignedTinyInteger('star_rating')->nullable()->after('room_type');
            $table->date('check_in')->nullable()->after('star_rating');
            $table->date('check_out')->nullable()->after('check_in');
            $table->string('start_time', 20)->nullable()->after('check_out');
            $table->string('end_time', 20)->nullable()->after('start_time');
            $table->text('notes')->nullable()->after('end_time');
        });

        Schema::create('quotation_days', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('quotation_id')->constrained('quotations')->cascadeOnDelete();
            $table->unsignedSmallInteger('day_no');
            $table->date('day_date')->nullable();
            $table->string('destination_name', 120)->nullable();
            $table->string('title', 200)->nullable();
            $table->text('description')->nullable();
            $table->timestamps();

            $table->unique(['quotation_id', 'day_no']);
        });

        Schema::create('itinerary_library_items', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('section_type', 40); // DayItinerary, Accommodation, Activity, Transportation, Insurance, Meal, Flight
            $table->string('destination_name', 120)->nullable();
            $table->string('title', 200);
            $table->text('description')->nullable();
            $table->decimal('default_net_cost', 14, 2)->default('0.00');
            $table->decimal('default_markup_percent', 8, 2)->default('0.00');
            $table->string('meal_plan', 40)->nullable();
            $table->string('room_type', 100)->nullable();
            $table->unsignedTinyInteger('star_rating')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['company_id', 'section_type', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('itinerary_library_items');
        Schema::dropIfExists('quotation_days');

        Schema::table('quotation_items', function (Blueprint $table) {
            $table->dropColumn([
                'day_no', 'event_date', 'hotel_option', 'net_cost', 'markup_percent',
                'meal_plan', 'room_type', 'star_rating', 'check_in', 'check_out',
                'start_time', 'end_time', 'notes',
            ]);
        });

        Schema::table('quotations', function (Blueprint $table) {
            $table->dropColumn([
                'title', 'destinations_route', 'cover_photo_url', 'pricing_mode', 'gst_mode',
                'base_markup_percent', 'extra_markup', 'cgst_percent', 'sgst_percent',
                'igst_percent', 'tcs_percent', 'currency', 'selected_option', 'early_bird_offer',
            ]);
        });
    }
};
