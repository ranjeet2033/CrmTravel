<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->string('salutation', 20)->nullable()->after('campaign');
            $table->string('destination_name', 180)->nullable()->after('email');
            $table->string('travel_month', 20)->nullable()->after('destination_name');
            $table->string('service_type', 60)->nullable()->after('transport');
        });
    }

    public function down(): void
    {
        Schema::table('leads', function (Blueprint $table) {
            $table->dropColumn(['salutation', 'destination_name', 'travel_month', 'service_type']);
        });
    }
};
