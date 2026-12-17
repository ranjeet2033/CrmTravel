<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement('ALTER TABLE followups MODIFY due_at TIMESTAMP NULL DEFAULT NULL');
            DB::statement('ALTER TABLE lead_assignments MODIFY assigned_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP');
            DB::statement('ALTER TABLE lead_activities MODIFY occurred_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP');
        } else {
            Schema::table('followups', function (Blueprint $table) {
                $table->timestamp('due_at')->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        // Keep safe nullable timestamps
    }
};
