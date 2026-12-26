<?php

namespace App\Domains\Accounting\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class JournalEntry extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'entry_date' => 'date',
    ];

    protected static function booted(): void
    {
        static::creating(function (JournalEntry $entry) {
            $entry->public_id ??= (string) Str::uuid();
        });
    }

    public function lines(): HasMany
    {
        return $this->hasMany(JournalLine::class);
    }
}

