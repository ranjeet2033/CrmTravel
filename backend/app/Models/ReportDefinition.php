<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class ReportDefinition extends Model
{
    use HasUuids;

    protected $fillable = ['key', 'name', 'category', 'filters_json', 'calculation_definition'];

    protected $casts = ['filters_json' => 'array'];
}
