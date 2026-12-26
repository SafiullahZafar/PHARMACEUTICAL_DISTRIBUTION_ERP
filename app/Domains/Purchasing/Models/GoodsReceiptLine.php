<?php

namespace App\Domains\Purchasing\Models;

use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GoodsReceiptLine extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_received' => 'decimal:4',
        'qty_released' => 'decimal:4',
        'qty_rejected' => 'decimal:4',
        'unit_cost' => 'decimal:4',
        'line_total' => 'decimal:2',
    ];

    public function goodsReceipt(): BelongsTo
    {
        return $this->belongsTo(GoodsReceipt::class);
    }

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

