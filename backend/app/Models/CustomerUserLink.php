<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class CustomerUserLink extends Model
{
    use HasUuids;

    protected $fillable = ['company_id', 'user_id', 'customer_id'];
}
