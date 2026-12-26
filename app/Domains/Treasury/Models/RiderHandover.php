<?php

namespace App\Domains\Treasury\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class RiderHandover extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'handover_date' => 'date',
        'expected_amount' => 'decimal:2',
        'actual_amount' => 'decimal:2',
        'discrepancy_amount' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::creating(function (RiderHandover $handover) {
            $handover->public_id ??= (string) Str::uuid();
        });
    }

    public function rider(): BelongsTo
    {
        return $this->belongsTo(User::class, 'rider_id');
    }

    public function cashier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'cashier_id');
    }

    public function till(): BelongsTo
    {
        return $this->belongsTo(Till::class);
    }
}

