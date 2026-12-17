<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Voucher extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'booking_id',
        'reservation_id',
        'voucher_no',
        'voucher_type',
        'file_id',
        'issued_at',
        'status',
    ];

    protected function casts(): array
    {
        return ['issued_at' => 'datetime'];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }
}
