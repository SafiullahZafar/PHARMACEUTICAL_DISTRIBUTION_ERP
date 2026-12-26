<?php

namespace App\Domains\Parties\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Party extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'is_supplier' => 'boolean',
        'is_customer' => 'boolean',
        'credit_limit' => 'decimal:2',
        'is_verified' => 'boolean',
        'is_active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Party $party) {
            $party->public_id ??= (string) Str::uuid();
        });
    }
}

