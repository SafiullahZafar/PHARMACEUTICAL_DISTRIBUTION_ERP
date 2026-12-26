<?php

namespace App\Domains\Tenancy\Actions;

use App\Domains\Tenancy\Models\AuditLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class RecordAuditAction
{
    public function execute(
        string $event,
        ?Model $auditable = null,
        ?int $tenantId = null,
        ?int $companyId = null,
        ?int $actorId = null,
        ?string $reason = null,
        ?array $oldValues = null,
        ?array $newValues = null,
    ): AuditLog {
        return AuditLog::create([
            'tenant_id' => $tenantId,
            'company_id' => $companyId,
            'actor_id' => $actorId ?? auth()->id(),
            'event' => $event,
            'auditable_type' => $auditable ? $auditable::class : null,
            'auditable_id' => $auditable?->getKey(),
            'reason' => $reason,
            'correlation_id' => request()?->header('X-Correlation-ID') ?? (string) Str::uuid(),
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => request()?->ip(),
        ]);
    }
}

