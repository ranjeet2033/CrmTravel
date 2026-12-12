<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class MessageTemplate extends Model
{
    use HasUuids;

    protected $fillable = [
        'company_id',
        'channel',
        'template_name',
        'subject',
        'body',
        'provider_template_id',
        'status',
    ];
}
