<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        $permissions = [
            'dashboard.owner.view',
            'company.settings.manage',
            'purchasing.grn.view',
            'purchasing.grn.create',
            'purchasing.bill.match',
            'quality.lot.release',
            'quality.lot.recall',
            'inventory.stock.view',
            'sales.order.view',
            'sales.order.create',
            'sales.order.cancel',
            'sales.invoice.view',
            'sales.return.create',
            'dispatch.shipment.view',
            'dispatch.shipment.create',
            'rider.stop.view',
            'rider.stop.deliver',
            'treasury.collection.create',
            'treasury.handover.verify',
            'treasury.expense.create',
            'accounting.ledger.view',
            'cost.view',
            'margin.view',
            'audit.log.view',
        ];

        foreach ($permissions as $perm) {
            Permission::firstOrCreate(['name' => $perm, 'guard_name' => 'web']);
        }

        $rolePermissions = [
            'platform_operator' => ['audit.log.view'],
            'group_owner' => $permissions,
            'company_admin' => $permissions,
            'branch_manager' => [
                'dashboard.owner.view', 'purchasing.grn.view', 'inventory.stock.view',
                'sales.order.view', 'sales.order.create', 'sales.order.cancel', 'sales.invoice.view',
                'dispatch.shipment.view', 'dispatch.shipment.create', 'treasury.expense.create',
                'cost.view', 'margin.view',
            ],
            'procurement_officer' => ['purchasing.grn.view', 'purchasing.grn.create', 'purchasing.bill.match', 'inventory.stock.view', 'cost.view'],
            'warehouse_supervisor' => ['purchasing.grn.view', 'purchasing.grn.create', 'inventory.stock.view', 'dispatch.shipment.view'],
            'picker' => ['inventory.stock.view'],
            'quality_officer' => ['purchasing.grn.view', 'quality.lot.release', 'quality.lot.recall', 'inventory.stock.view', 'sales.return.create'],
            'sales_manager' => ['sales.order.view', 'sales.order.create', 'sales.order.cancel', 'sales.invoice.view', 'margin.view'],
            'counter_operator' => ['sales.order.view', 'sales.order.create', 'sales.invoice.view', 'treasury.collection.create'],
            'field_rep' => ['sales.order.view', 'sales.order.create', 'treasury.collection.create'],
            'dispatcher' => ['sales.order.view', 'dispatch.shipment.view', 'dispatch.shipment.create'],
            'rider' => ['rider.stop.view', 'rider.stop.deliver', 'treasury.collection.create'],
            'collector' => ['sales.invoice.view', 'treasury.collection.create'],
            'cashier' => ['treasury.handover.verify', 'treasury.expense.create'],
            'accountant' => ['accounting.ledger.view', 'purchasing.bill.match', 'sales.invoice.view', 'cost.view', 'margin.view'],
            'finance_manager' => ['dashboard.owner.view', 'accounting.ledger.view', 'purchasing.bill.match', 'treasury.handover.verify', 'treasury.expense.create', 'cost.view', 'margin.view'],
            'hr_manager' => [],
            'payroll_officer' => [],
            'employee' => [],
            'fleet_manager' => ['dispatch.shipment.view'],
            'production_planner' => ['inventory.stock.view'],
            'auditor' => ['dashboard.owner.view', 'accounting.ledger.view', 'inventory.stock.view', 'sales.invoice.view', 'audit.log.view', 'cost.view', 'margin.view'],
            'customer_contact' => [],
            'supplier_contact' => [],
        ];

        foreach ($rolePermissions as $roleName => $perms) {
            $role = Role::firstOrCreate(['name' => $roleName, 'guard_name' => 'web']);
            $role->syncPermissions($perms);
        }
    }
}

