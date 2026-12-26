<?php

namespace App\Domains\Catalog\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PackConversion extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'base_units_per_pack' => 'decimal:4',
        'is_saleable' => 'boolean',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}

