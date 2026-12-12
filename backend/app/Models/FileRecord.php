<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class FileRecord extends Model
{
    use HasUuids, SoftDeletes;

    protected $table = 'files';

    protected $fillable = [
        'company_id',
        'storage_key',
        'file_name',
        'mime_type',
        'size',
        'checksum',
        'uploaded_by',
        'access_class',
        'scan_status',
    ];

    protected function casts(): array
    {
        return [
            'size' => 'integer',
        ];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
