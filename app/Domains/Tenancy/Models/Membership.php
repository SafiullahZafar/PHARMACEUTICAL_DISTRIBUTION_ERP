<?php

namespace App\Domains\Tenancy\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Membership extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'allowed_branch_ids' => 'array',
        'allowed_warehouse_ids' => 'array',
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function company(): BelongsTo
    {
        return $this->belongsTo(Company::class);
    }

    public function defaultBranch(): BelongsTo
    {
        return $this->belongsTo(Branch::class, 'default_branch_id');
    }

    public function allowsBranch(int $branchId): bool
    {
        if (empty($this->allowed_branch_ids)) {
            return true;
        }

        return in_array($branchId, $this->allowed_branch_ids, true);
    }
}

