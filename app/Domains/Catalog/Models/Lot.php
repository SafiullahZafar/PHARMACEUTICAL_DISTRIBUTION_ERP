<?php

namespace App\Domains\Catalog\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Lot extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'manufacture_date' => 'date',
        'expiry_date' => 'date',
        'is_recalled' => 'boolean',
        'recalled_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Lot $lot) {
            $lot->public_id ??= (string) Str::uuid();
        });
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function costLayers(): HasMany
    {
        return $this->hasMany(CostLayer::class);
    }
}

