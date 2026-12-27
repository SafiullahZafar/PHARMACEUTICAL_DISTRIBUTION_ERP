<?php

namespace App\Domains\Extended\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class StockTransfer extends Model
{
    protected $guarded = ['id'];
    protected $casts = ['transfer_date' => 'date'];

    protected static function booted(): void
    {
        static::creating(fn (self $m) => $m->public_id ??= (string) Str::uuid());
    }
}

