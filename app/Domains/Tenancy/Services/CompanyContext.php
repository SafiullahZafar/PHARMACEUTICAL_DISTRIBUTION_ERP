<?php

namespace App\Domains\Tenancy\Services;

use App\Domains\Tenancy\Models\Branch;
use App\Domains\Tenancy\Models\Company;
use App\Domains\Tenancy\Models\Membership;
use App\Domains\Tenancy\Models\Tenant;
use App\Domains\Tenancy\Models\Warehouse;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;

class CompanyContext
{
    private ?User $user = null;
    private ?Membership $membership = null;
    private ?Company $company = null;
    private ?Branch $branch = null;
    private ?Warehouse $warehouse = null;

    public function setFromUser(User $user, ?int $requestedCompanyId = null, ?int $requestedBranchId = null): void
    {
        $this->user = $user;

        $query = Membership::with(['tenant', 'company', 'defaultBranch'])
            ->where('user_id', $user->id)
            ->where('is_active', true);

        if ($requestedCompanyId !== null) {
            $membership = (clone $query)->where('company_id', $requestedCompanyId)->first();
            if (! $membership) {
                throw new AuthorizationException('You do not have active membership in the requested company.');
            }
        } else {
            $membership = $query->first();
        }

        if (! $membership || ! $membership->tenant?->is_active || ! $membership->company?->is_active) {
            $this->clear();
            return;
        }

        $this->membership = $membership;
        $this->company = $membership->company;

        if ($requestedBranchId !== null) {
            $branch = Branch::where('company_id', $this->company->id)
                ->where('id', $requestedBranchId)
                ->where('is_active', true)
                ->first();

            if ($branch && $membership->allowsBranch($branch->id)) {
                $this->branch = $branch;
            }
        }

        if (! $this->branch) {
            $this->branch = $membership->defaultBranch
                ?? Branch::where('company_id', $this->company->id)->where('is_active', true)->first();
        }

        if ($this->branch) {
            $this->warehouse = Warehouse::where('company_id', $this->company->id)
                ->where('branch_id', $this->branch->id)
                ->where('is_active', true)
                ->first();
        }
    }

    public function setExplicit(Company $company, ?Branch $branch = null, ?Warehouse $warehouse = null, ?User $user = null): void
    {
        $this->user = $user;
        $this->company = $company;
        $this->branch = $branch ?? Branch::where('company_id', $company->id)->first();
        $this->warehouse = $warehouse ?? ($this->branch
            ? Warehouse::where('company_id', $company->id)->where('branch_id', $this->branch->id)->first()
            : null);
    }

    public function clear(): void
    {
        $this->user = null;
        $this->membership = null;
        $this->company = null;
        $this->branch = null;
        $this->warehouse = null;
    }

    public function user(): ?User
    {
        return $this->user;
    }

    public function membership(): ?Membership
    {
        return $this->membership;
    }

    public function tenant(): ?Tenant
    {
        return $this->company?->tenant;
    }

    public function company(): ?Company
    {
        return $this->company;
    }

    public function companyId(): int
    {
        if (! $this->company) {
            throw new AuthorizationException('No active company context.');
        }

        return $this->company->id;
    }

    public function branch(): ?Branch
    {
        return $this->branch;
    }

    public function branchId(): int
    {
        if (! $this->branch) {
            throw new AuthorizationException('No active branch context.');
        }

        return $this->branch->id;
    }

    public function warehouse(): ?Warehouse
    {
        return $this->warehouse;
    }

    public function hasCompany(): bool
    {
        return $this->company !== null;
    }
}

