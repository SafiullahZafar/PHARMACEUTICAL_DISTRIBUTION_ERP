<?php

namespace App\Domains\Purchasing\Actions;

use App\Domains\Accounting\Actions\PostJournalEntryAction;
use App\Domains\Purchasing\Models\GoodsReceipt;
use App\Domains\Purchasing\Models\VendorBill;
use App\Domains\Tenancy\Actions\NextDocumentNumberAction;
use DomainException;
use Illuminate\Support\Facades\DB;

class MatchVendorBillAction
{
    public function __construct(
        private NextDocumentNumberAction $nextNumber,
        private PostJournalEntryAction $postJournal,
    ) {}

    public function execute(
        GoodsReceipt $grn,
        string $supplierInvoiceNo,
        string $billDate,
        ?float $billAmount = null,
        ?int $actorId = null,
    ): VendorBill {
        return DB::transaction(function () use ($grn, $supplierInvoiceNo, $billDate, $billAmount, $actorId): VendorBill {
            $duplicate = VendorBill::where('company_id', $grn->company_id)
                ->where('supplier_id', $grn->supplier_id)
                ->where('supplier_invoice_no', $supplierInvoiceNo)
                ->exists();

            if ($duplicate) {
                throw new DomainException("Duplicate supplier invoice number {$supplierInvoiceNo}.");
            }

            $amount = round($billAmount ?? (float) $grn->total_cost, 2);
            if (abs($amount - (float) $grn->total_cost) > 0.01) {
                throw new DomainException("Bill amount ({$amount}) does not match GRN cost ({$grn->total_cost}).");
            }

            // 3-way match check against Purchase Order if linked
            if ($grn->purchase_order_id) {
                $po = \App\Domains\Purchasing\Models\PurchaseOrder::with('lines')->find($grn->purchase_order_id);
                if ($po && abs($amount - (float) $po->total_amount) > 0.01 && $amount > (float) $po->total_amount) {
                    throw new DomainException("3-Way Match variance: Bill ({$amount}) exceeds PO total ({$po->total_amount}).");
                }
            }

            $bill = VendorBill::create([
                'company_id' => $grn->company_id,
                'branch_id' => $grn->branch_id,
                'supplier_id' => $grn->supplier_id,
                'goods_receipt_id' => $grn->id,
                'bill_number' => $this->nextNumber->execute($grn->company_id, 'vendor_bill', 'BILL', $grn->branch_id),
                'supplier_invoice_no' => $supplierInvoiceNo,
                'bill_date' => $billDate,
                'due_date' => $billDate,
                'total_amount' => $amount,
                'amount_paid' => 0,
                'status' => 'matched',
                'created_by' => $actorId ?? auth()->id(),
            ]);

            $this->postJournal->execute(
                companyId: $grn->company_id,
                entryDate: $billDate,
                sourceType: VendorBill::class,
                sourceId: $bill->id,
                sourceKey: "vendor_bill:{$bill->id}:match",
                description: "Vendor Bill {$bill->bill_number} matched to {$grn->grn_number}",
                lines: [
                    ['account_code' => '2110', 'debit' => $amount, 'party_id' => $grn->supplier_id],
                    ['account_code' => '2000', 'credit' => $amount, 'party_id' => $grn->supplier_id],
                ],
                branchId: $grn->branch_id,
                actorId: $actorId,
            );

            return $bill;
        });
    }
}

