<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class SavedReport extends Model
{
    use HasUuids;

    protected $fillable = ['user_id', 'report_key', 'name', 'filters_json'];

    protected $casts = ['filters_json' => 'array'];
}
