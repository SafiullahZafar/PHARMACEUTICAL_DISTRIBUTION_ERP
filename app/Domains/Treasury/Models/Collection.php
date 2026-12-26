<?php

namespace App\Domains\Treasury\Models;

use App\Domains\Parties\Models\Party;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Collection extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'collection_date' => 'date',
        'amount' => 'decimal:2',
        'amount_handed_over' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::creating(function (Collection $col) {
            $col->public_id ??= (string) Str::uuid();
        });
    }

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Party::class, 'customer_id');
    }

    public function collector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'collector_id');
    }

    public function allocations(): HasMany
    {
        return $this->hasMany(CollectionAllocation::class);
    }
}

