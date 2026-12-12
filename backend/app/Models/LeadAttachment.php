<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeadAttachment extends Model
{
    use HasUuids;

    protected $fillable = [
        'lead_id',
        'file_id',
        'category',
    ];

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }
}
