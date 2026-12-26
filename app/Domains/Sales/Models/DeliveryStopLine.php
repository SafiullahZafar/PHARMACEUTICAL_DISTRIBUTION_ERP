<?php

namespace App\Domains\Sales\Models;

use App\Domains\Catalog\Models\CostLayer;
use App\Domains\Catalog\Models\Lot;
use App\Domains\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DeliveryStopLine extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_dispatched' => 'decimal:4',
        'qty_accepted' => 'decimal:4',
        'qty_declined' => 'decimal:4',
        'unit_cost' => 'decimal:4',
        'unit_price' => 'decimal:4',
    ];

    public function deliveryStop(): BelongsTo
    {
        return $this->belongsTo(DeliveryStop::class);
    }

    public function salesOrderLine(): BelongsTo
    {
        return $this->belongsTo(SalesOrderLine::class);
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

