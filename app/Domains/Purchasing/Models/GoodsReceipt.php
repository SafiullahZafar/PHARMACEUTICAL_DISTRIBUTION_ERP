<?php

namespace App\Domains\Purchasing\Models;

use App\Domains\Parties\Models\Party;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class GoodsReceipt extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'received_date' => 'date',
        'total_cost' => 'decimal:2',
        'qa_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (GoodsReceipt $grn) {
            $grn->public_id ??= (string) Str::uuid();
        });
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Party::class, 'supplier_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(GoodsReceiptLine::class);
    }
}

