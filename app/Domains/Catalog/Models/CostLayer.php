<?php

namespace App\Domains\Catalog\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CostLayer extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'received_at' => 'datetime',
        'unit_cost' => 'decimal:4',
        'qty_received' => 'decimal:4',
        'qty_remaining' => 'decimal:4',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(Lot::class);
    }
}

