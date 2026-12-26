<?php

namespace App\Domains\Recall\Models;

use App\Domains\Parties\Models\Party;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RecallImpact extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'qty_affected' => 'decimal:4',
        'qty_recovered' => 'decimal:4',
        'acknowledged_at' => 'datetime',
    ];

    public function recallCase(): BelongsTo
    {
        return $this->belongsTo(RecallCase::class);
    }

    public function party(): BelongsTo
    {
        return $this->belongsTo(Party::class);
    }
}

