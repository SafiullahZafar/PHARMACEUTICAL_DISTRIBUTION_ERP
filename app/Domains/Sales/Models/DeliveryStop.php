<?php

namespace App\Domains\Sales\Models;

use App\Domains\Parties\Models\Party;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class DeliveryStop extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'delivered_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (DeliveryStop $stop) {
            $stop->public_id ??= (string) Str::uuid();
        });
    }

    public function shipment(): BelongsTo
    {
        return $this->belongsTo(Shipment::class);
    }

    public function salesOrder(): BelongsTo
    {
        return $this->belongsTo(SalesOrder::class);
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Party::class, 'customer_id');
    }

    public function lines(): HasMany
    {
        return $this->hasMany(DeliveryStopLine::class);
    }
}

