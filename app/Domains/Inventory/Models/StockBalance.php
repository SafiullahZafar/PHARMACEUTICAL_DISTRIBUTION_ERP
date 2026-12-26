<?php

namespace App\Domains\Inventory\Models;

use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use App\Domains\Tenancy\Models\Bin;
use App\Domains\Tenancy\Models\Warehouse;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StockBalance extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_on_hand' => 'decimal:4',
        'qty_reserved' => 'decimal:4',
    ];

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(Lot::class);
    }

    public function warehouse(): BelongsTo
    {
        return $this->belongsTo(Warehouse::class);
    }

    public function bin(): BelongsTo
    {
        return $this->belongsTo(Bin::class);
    }
}

