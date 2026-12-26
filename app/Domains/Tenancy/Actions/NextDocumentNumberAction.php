<?php

namespace App\Domains\Tenancy\Actions;

use App\Domains\Tenancy\Models\DocumentSequence;
use Illuminate\Support\Facades\DB;

class NextDocumentNumberAction
{
    public function execute(int $companyId, string $documentType, string $defaultPrefix, ?int $branchId = null): string
    {
        return DB::transaction(function () use ($companyId, $documentType, $defaultPrefix, $branchId): string {
            $sequence = DocumentSequence::where('company_id', $companyId)
                ->where('branch_id', $branchId)
                ->where('document_type', $documentType)
                ->lockForUpdate()
                ->first();

            if (! $sequence) {
                $sequence = DocumentSequence::create([
                    'company_id' => $companyId,
                    'branch_id' => $branchId,
                    'document_type' => $documentType,
                    'prefix' => $defaultPrefix,
                    'next_number' => 1,
                    'padding' => 5,
                ]);
            }

            $number = $sequence->next_number;
            $sequence->increment('next_number');

            return sprintf('%s-%s', $sequence->prefix, str_pad((string) $number, $sequence->padding, '0', STR_PAD_LEFT));
        });
    }
}

