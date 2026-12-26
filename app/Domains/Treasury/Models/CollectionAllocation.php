<?php

namespace App\Domains\Treasury\Models;

use App\Domains\Sales\Models\SalesInvoice;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CollectionAllocation extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'amount_applied' => 'decimal:2',
    ];

    public function collection(): BelongsTo
    {
        return $this->belongsTo(Collection::class);
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(SalesInvoice::class, 'sales_invoice_id');
    }
}

