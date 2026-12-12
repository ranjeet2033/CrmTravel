<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class AttributionRule extends Model
{
    use HasUuids;

    protected $fillable = ['company_id', 'rule_key', 'name', 'is_active', 'config_json'];

    protected $casts = ['is_active' => 'boolean', 'config_json' => 'array'];
}
