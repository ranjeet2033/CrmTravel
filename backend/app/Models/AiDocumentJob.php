<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AiDocumentJob extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'company_id',
        'file_id',
        'created_by',
        'status',
        'provider',
        'model',
        'doc_type',
        'extracted_json',
        'warnings_json',
        'error_message',
        'committed_quotation_id',
        'committed_package_id',
        'processed_at',
        'committed_at',
    ];

    protected function casts(): array
    {
        return [
            'extracted_json' => 'array',
            'warnings_json' => 'array',
            'processed_at' => 'datetime',
            'committed_at' => 'datetime',
        ];
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function file(): BelongsTo
    {
        return $this->belongsTo(FileRecord::class, 'file_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function committedQuotation(): BelongsTo
    {
        return $this->belongsTo(Quotation::class, 'committed_quotation_id');
    }

    public function committedPackage(): BelongsTo
    {
        return $this->belongsTo(Package::class, 'committed_package_id');
    }
}
