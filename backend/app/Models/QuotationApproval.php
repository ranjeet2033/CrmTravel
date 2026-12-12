<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class QuotationApproval extends Model
{
    use HasUuids;

    protected $fillable = [
        'quotation_id',
        'revision_no',
        'requested_by',
        'approver_id',
        'status',
        'remarks',
    ];
}
