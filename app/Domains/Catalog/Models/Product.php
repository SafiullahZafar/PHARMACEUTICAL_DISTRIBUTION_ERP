<?php

namespace App\Domains\Catalog\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Product extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'reorder_level' => 'decimal:4',
        'tax_rate' => 'decimal:4',
        'default_sale_price' => 'decimal:4',
        'requires_prescription' => 'boolean',
        'is_active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Product $product) {
            $product->public_id ??= (string) Str::uuid();
        });
    }

    public function packConversions(): HasMany
    {
        return $this->hasMany(PackConversion::class);
    }

    public function lots(): HasMany
    {
        return $this->hasMany(Lot::class);
    }
}

