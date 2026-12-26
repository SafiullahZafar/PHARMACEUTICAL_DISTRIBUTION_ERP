<?php

namespace App\Domains\Inventory\Models;

use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockReservation extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_reserved' => 'decimal:4',
        'expires_at' => 'datetime',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(Lot::class);
    }

    public function costLayer(): BelongsTo
    {
        return $this->belongsTo(CostLayer::class);
    }
}

