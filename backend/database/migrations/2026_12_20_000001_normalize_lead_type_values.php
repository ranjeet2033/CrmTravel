<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('leads')
            ->whereRaw("LOWER(TRIM(lead_type)) IN ('b2b', 'agent', 'b2b partner', 'partner')")
            ->where('lead_type', '!=', 'B2B')
            ->update(['lead_type' => 'B2B']);

        DB::table('leads')
            ->where(function ($q) {
                $q->whereNull('lead_type')
                    ->orWhereRaw("TRIM(lead_type) = ''")
                    ->orWhereRaw("LOWER(TRIM(lead_type)) IN ('b2c', 'client', 'direct', 'customer', 'client (b2c direct)')");
            })
            ->where(function ($q) {
                $q->whereNull('lead_type')
                    ->orWhere('lead_type', '!=', 'B2C');
            })
            ->update(['lead_type' => 'B2C']);

        DB::table('bookings')
            ->whereRaw("LOWER(TRIM(booking_type)) = 'b2b'")
            ->where('booking_type', '!=', 'B2B')
            ->update(['booking_type' => 'B2B']);

        DB::table('bookings')
            ->where(function ($q) {
                $q->whereNull('booking_type')
                    ->orWhereRaw("TRIM(booking_type) = ''")
                    ->orWhereRaw("LOWER(TRIM(booking_type)) = 'b2c'");
            })
            ->where(function ($q) {
                $q->whereNull('booking_type')
                    ->orWhere('booking_type', '!=', 'B2C');
            })
            ->update(['booking_type' => 'B2C']);
    }

    public function down(): void
    {
        // Normalization is non-destructive and irreversible by design.
    }
};
