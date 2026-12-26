<?php

namespace App\Domains\Treasury\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class Expense extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'expense_date' => 'date',
        'amount' => 'decimal:2',
    ];

    protected static function booted(): void
    {
        static::creating(function (Expense $expense) {
            $expense->public_id ??= (string) Str::uuid();
        });
    }

    public function till(): BelongsTo
    {
        return $this->belongsTo(Till::class);
    }
}

