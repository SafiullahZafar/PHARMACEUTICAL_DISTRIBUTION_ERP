<?php

namespace App\Domains\Tenancy\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class Tenant extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'settings' => 'array',
        'enabled_modules' => 'array',
        'trial_ends_at' => 'datetime',
        'license_expires_at' => 'datetime',
        'is_demo' => 'boolean',
        'is_active' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Tenant $tenant) {
            $tenant->public_id ??= (string) Str::uuid();
            $tenant->license_key ??= 'RXP-' . strtoupper(Str::random(12));
        });
    }

    public function companies(): HasMany
    {
        return $this->hasMany(Company::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(PlatformMessage::class);
    }

    public function hasModule(string $moduleKey): bool
    {
        if (empty($this->enabled_modules)) {
            return true;
        }

        return in_array($moduleKey, $this->enabled_modules, true);
    }

    public function isLicenseValid(): bool
    {
        if (! $this->is_active || $this->plan === 'cancelled') {
            return false;
        }

        if ($this->license_expires_at && $this->license_expires_at->isPast()) {
            return false;
        }

        return true;
    }
}
