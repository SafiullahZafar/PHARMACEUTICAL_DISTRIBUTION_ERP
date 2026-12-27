<?php

namespace App\Domains\Tenancy\Services;

class ModuleRegistry
{
    public const ALL_MODULES = [
        'core_distribution' => 'Core Inventory, Purchasing, Sales & GL',
        'po_three_way_match' => 'Purchase Orders & 3-Way Match',
        'transfers' => 'Inter-Branch Stock Transfers',
        'pricing' => 'Wholesale Pricing & Bonus Schemes',
        'dispatch_gps' => 'Dispatch, Fleet & Live GPS Rider Tracking',
        'field_sales' => 'Field Reps & Doctor Visits',
        'banking' => 'Banking & Reconciliation',
        'hr_payroll' => 'HR, Attendance & Payroll',
        'assets' => 'Fixed Assets & Depreciation',
        'portals' => 'Customer & Supplier Portals',
        'manufacturing' => 'Manufacturing & Work Orders',
        'ai_automation' => 'Automation & Reorder Intelligence',
        'api_mobile' => 'Mobile App API (/api/v1)',
    ];

    public static function defaultKeys(): array
    {
        return array_keys(self::ALL_MODULES);
    }
}

