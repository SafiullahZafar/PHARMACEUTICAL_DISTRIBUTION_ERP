<?php

namespace App\Domains\Sales\Models;

use App\Domains\Catalog\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesOrderLine extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_ordered' => 'decimal:4',
        'qty_reserved' => 'decimal:4',
        'qty_dispatched' => 'decimal:4',
        'qty_delivered' => 'decimal:4',
        'qty_declined' => 'decimal:4',
        'qty_backordered' => 'decimal:4',
        'unit_price' => 'decimal:4',
        'discount_amount' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'line_total' => 'decimal:2',
    ];

    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }
}

