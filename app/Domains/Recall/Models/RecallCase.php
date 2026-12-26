<?php

namespace App\Domains\Recall\Models;

use App\Domains\Catalog\Models\Lot;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class RecallCase extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'company_held_qty' => 'decimal:4',
        'buyer_outstanding_qty' => 'decimal:4',
        'closed_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (RecallCase $recall) {
            $recall->public_id ??= (string) Str::uuid();
        });
    }

    public function lot(): BelongsTo
    {
        return $this->belongsTo(Lot::class);
    }

    public function impacts(): HasMany
    {
        return $this->hasMany(RecallImpact::class);
    }
}

