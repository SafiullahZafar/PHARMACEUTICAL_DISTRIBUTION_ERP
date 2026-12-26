<?php

namespace App\Domains\Accounting\Actions;

use App\Domains\Accounting\Models\Account;

class SeedDefaultChartOfAccountsAction
{
    public function execute(int $companyId): void
    {
        $accounts = [
            ['code' => '1010', 'name' => 'Cash in Till', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1050', 'name' => 'Rider Cash Custody', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1100', 'name' => 'Bank Accounts', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1200', 'name' => 'Accounts Receivable', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1300', 'name' => 'Saleable Warehouse Inventory', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1310', 'name' => 'Inventory Held for Inspection', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '1320', 'name' => 'Inventory in Transit', 'type' => 'asset', 'is_control_account' => true],
            ['code' => '2000', 'name' => 'Accounts Payable', 'type' => 'liability', 'is_control_account' => true],
            ['code' => '2110', 'name' => 'Goods Received Pending Invoice', 'type' => 'liability', 'is_control_account' => true],
            ['code' => '3000', 'name' => 'Owner Equity', 'type' => 'equity', 'is_control_account' => false],
            ['code' => '4000', 'name' => 'Sales Revenue', 'type' => 'revenue', 'is_control_account' => false],
            ['code' => '4100', 'name' => 'Sales Returns', 'type' => 'revenue', 'is_control_account' => false],
            ['code' => '5000', 'name' => 'Cost of Goods Sold', 'type' => 'expense', 'is_control_account' => false],
            ['code' => '6100', 'name' => 'Delivery & Operating Expenses', 'type' => 'expense', 'is_control_account' => false],
        ];

        foreach ($accounts as $acc) {
            Account::firstOrCreate(
                ['company_id' => $companyId, 'code' => $acc['code']],
                [
                    'name' => $acc['name'],
                    'type' => $acc['type'],
                    'is_control_account' => $acc['is_control_account'],
                    'is_active' => true,
                ]
            );
        }
    }
}

