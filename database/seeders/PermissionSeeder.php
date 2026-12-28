<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        /*
        |--------------------------------------------------------------------------
        | Permission Definitions
        |--------------------------------------------------------------------------
        */

        $permissions = [
            // Dashboard
            'dashboard.view',

            // User Management
            'users.view',
            'users.create',
            'users.update-identity',
            'users.reset-password',
            'users.manage-status',
            'users.assign-roles',
            'users.update-profile',

            // Roles and Permissions
            'roles.view',
            'roles.create',
            'roles.update',
            'roles.delete',
            'permissions.manage',

            // Items
            'items.view',
            'items.create',
            'items.update',
            'items.manage-prices',
            'items.manage-status',
            'items.import',
            'master-data-import.view',

            // Units of Measure
            'uoms.view',
            'uoms.create',
            'uoms.update',
            'uoms.manage-status',

            // Categories
            'categories.view',
            'categories.create',
            'categories.update',
            'categories.manage-status',
            'categories.import',

            // Brands
            'brands.view',
            'brands.create',
            'brands.update',
            'brands.manage-status',
            'brands.import',

            // Customers
            'customers.view',
            'customers.create',
            'customers.update',
            'customers.manage-status',
            'customers.view-credit',

            // Suppliers
            'suppliers.view',
            'suppliers.create',
            'suppliers.update',
            'suppliers.manage-status',
            'suppliers.import',

            // Tax Configuration
            'tax-configurations.view',
            'tax-configurations.create',
            'tax-configurations.update',
            'tax-configurations.manage-status',

            // Warehouses
            'warehouses.view',
            'warehouses.create',
            'warehouses.update',
            'warehouses.manage-status',
            'warehouses.assign-users',

            // Purchase Orders
            'purchase-orders.view',
            'purchase-orders.create',
            'purchase-orders.update',
            'purchase-orders.submit',
            'purchase-orders.cancel-draft',
            'purchase-orders.close',

            // Price
            'price-types.view',
            'price-types.create',
            'price-types.update',
            'price-types.manage-status',

            // Goods Receipts
            'goods-receipts.view',
            'goods-receipts.create',
            'goods-receipts.update',
            'goods-receipts.submit',
            'goods-receipts.verify',
            'goods-receipts.return',
            'goods-receipts.post',
            'goods-receipts.cancel',

            // Inventory
            'inventory.view',
            'inventory.adjust',
            'inventory.transfer',
            'inventory.reorder-level.update',
            'inventory.adjustments.out',

            // Opening Inventory
            'opening-inventories.view',
            'opening-inventories.create',
            'opening-inventories.import',

            // Physical Inventory Counts
            'physical-inventory-counts.view',
            'physical-inventory-counts.post',
            

            // Sales Orders
            'sales-orders.view',
            'sales-orders.create',
            'sales-orders.update',
            'sales-orders.finalize',

            // Unserved Items
            'unserved-items.view',
            'unserved-items.fulfill',

            // Accounting
            'accounting.view',
            'accounting.manage',

            // Reports
            'reports.view',
            'reports.export',

            // System Settings
            'settings.view',
            'settings.update',
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate([
                'name' => $permission,
                'guard_name' => 'web',
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Role Permission Assignments
        |--------------------------------------------------------------------------
        */

        $rolePermissions = [

            /*
            |--------------------------------------------------------------------------
            | System Administrator
            |--------------------------------------------------------------------------
            | Unrestricted access will be implemented through Laravel Gate.
            | Individual permissions are not required for this role.
            */

            'System Administrator' => [],

            /*
            |--------------------------------------------------------------------------
            | Administrator
            |--------------------------------------------------------------------------
            | User and system administration, plus broad ERP access.
            | Cannot manage roles or permission definitions.
            */

            'Administrator' => [
                'dashboard.view',

                'users.view',
                'users.create',
                'users.reset-password',
                'users.manage-status',
                'users.assign-roles',
                'users.update-profile',

                'items.view',
                'items.create',
                'items.update',
                'items.manage-prices',
                'items.manage-status',
                'items.import',
                'master-data-import.view',

                'uoms.view',
                'uoms.create',
                'uoms.update',
                'uoms.manage-status',

                'categories.view',
                'categories.create',
                'categories.update',
                'categories.manage-status',
                'categories.import',
                
                'brands.view',
                'brands.create',
                'brands.update',
                'brands.manage-status',
                'brands.import',

                'price-types.view',
                'price-types.create',
                'price-types.update',
                'price-types.manage-status',

                'tax-configurations.view',
                'tax-configurations.create',
                'tax-configurations.update',
                'tax-configurations.manage-status',

                'customers.view',
                'customers.create',
                'customers.update',
                'customers.manage-status',
                'customers.view-credit',

                'suppliers.view',
                'suppliers.create',
                'suppliers.update',
                'suppliers.manage-status',
                'suppliers.import',

                'warehouses.view',
                'warehouses.create',
                'warehouses.update',
                'warehouses.manage-status',
                'warehouses.assign-users',

                'purchase-orders.view',
                'purchase-orders.create',
                'purchase-orders.update',
                'purchase-orders.submit',
                'purchase-orders.cancel-draft',
                'purchase-orders.close',

                'goods-receipts.view',
                'goods-receipts.create',
                'goods-receipts.update',
                'goods-receipts.submit',
                'goods-receipts.verify',
                'goods-receipts.return',
                'goods-receipts.post',
                'goods-receipts.cancel',

                // Sales
                'sales-orders.view',
                'sales-orders.create',
                'sales-orders.update',
                'sales-orders.finalize',

                // Unserved Items
                'unserved-items.view',
                'unserved-items.fulfill',                

                // Inventory
                'inventory.view',
                'inventory.adjust',
                'inventory.transfer',
                'inventory.reorder-level.update',
                'inventory.adjustments.out',

                // Opening Inventory
                'opening-inventories.view',
                'opening-inventories.create',
                'opening-inventories.import',

                // Physical Inventory Counts
                'physical-inventory-counts.view',
                'physical-inventory-counts.post',

                'accounting.view',
                'accounting.manage',

                'reports.view',
                'reports.export',

                'settings.view',
            ],

            /*
            |--------------------------------------------------------------------------
            | Manager
            |--------------------------------------------------------------------------
            | Broad operational management.
            */

            'Manager' => [
                'dashboard.view',

                'items.view',
                'items.create',
                'items.update',
                'items.manage-prices',
                'items.manage-status',

                'uoms.view',
                'uoms.create',
                'uoms.update',
                'uoms.manage-status',
                'users.update-profile',

                'categories.view',
                'categories.create',
                'categories.update',
                'categories.manage-status',

                'price-types.view',
                'price-types.create',
                'price-types.update',
                'price-types.manage-status',

                'tax-configurations.view',
                'tax-configurations.create',
                'tax-configurations.update',
                'tax-configurations.manage-status',

                'brands.view',
                'brands.create',
                'brands.update',
                'brands.manage-status',

                'customers.view',
                'customers.create',
                'customers.update',
                'customers.manage-status',
                'customers.view-credit',

                'suppliers.view',
                'suppliers.create',
                'suppliers.update',
                'suppliers.manage-status',

                'warehouses.view',
                'warehouses.create',
                'warehouses.update',
                'warehouses.manage-status',
                'warehouses.assign-users',

                'purchase-orders.view',
                'purchase-orders.create',
                'purchase-orders.update',
                'purchase-orders.submit',
                'purchase-orders.cancel-draft',
                'purchase-orders.close',

                'goods-receipts.view',
                'goods-receipts.create',
                'goods-receipts.update',
                'goods-receipts.submit',
                'goods-receipts.verify',
                'goods-receipts.return',
                'goods-receipts.post',
                'goods-receipts.cancel',

                // Sales
                'sales-orders.view',
                'sales-orders.create',
                'sales-orders.update',
                'sales-orders.finalize',

                // Unserved Items
                'unserved-items.view',
                'unserved-items.fulfill',                

                // Inventory
                'inventory.view',
                'inventory.adjust',
                'inventory.transfer',
                'inventory.reorder-level.update',
                'inventory.adjustments.out',

                // Opening Inventory
                'opening-inventories.view',
                'opening-inventories.create',

                // Physical Inventory Counts
                'physical-inventory-counts.view',
                'physical-inventory-counts.post',

                'accounting.view',

                'reports.view',
                'reports.export',

                'users.view',
                'users.create',
                'users.reset-password',
                'users.manage-status',
                'users.assign-roles',
            ],

            /*
            |--------------------------------------------------------------------------
            | Accounting
            |--------------------------------------------------------------------------
            */

            'Accounting' => [
                'dashboard.view',

                'items.view',
                'uoms.view',
                'categories.view',
                'brands.view',
                'customers.view',
                'customers.view-credit',
                'suppliers.view',
                'warehouses.view',
                'price-types.view',

                // Sales
                'sales-orders.view',

                'unserved-items.view',

                'tax-configurations.view',
                'tax-configurations.create',
                'tax-configurations.update',
                'tax-configurations.manage-status',

                'purchase-orders.view',
                'purchase-orders.cancel-draft',
                'purchase-orders.close',

                'goods-receipts.view',
                'goods-receipts.verify',
                'goods-receipts.return',
                'goods-receipts.post',
                'goods-receipts.cancel',

                'inventory.view',

                'opening-inventories.view',
                // Physical Inventory Counts
                'physical-inventory-counts.view',
                'sales-orders.view',

                'accounting.view',
                'accounting.manage',

                'reports.view',
                'reports.export',
            ],

            /*
            |--------------------------------------------------------------------------
            | Sales
            |--------------------------------------------------------------------------
            */

            'Sales' => [
                'dashboard.view',

                'items.view',
                'uoms.view',
                'categories.view',
                'suppliers.view',
                'brands.view',
                
                'price-types.view',
                'tax-configurations.view',

                'customers.view',
                'customers.create',
                'customers.update',
                'customers.view-credit',

                'warehouses.view',
                'inventory.view',

                'sales-orders.view',
                'sales-orders.create',
                'sales-orders.update',
                'sales-orders.finalize',

                'unserved-items.view',

                'reports.view',
            ],

            /*
            |--------------------------------------------------------------------------
            | Warehouseman
            |--------------------------------------------------------------------------
            */

            'Warehouseman' => [
                'dashboard.view',

                'items.view',
                'uoms.view',
                'categories.view',
                'suppliers.view',
                'warehouses.view',
                'brands.view',

                'goods-receipts.view',
                'goods-receipts.create',
                'goods-receipts.update',
                'goods-receipts.submit',
                'goods-receipts.cancel',

                'inventory.view',
                'inventory.adjust',
                'inventory.transfer',

                // Unserved Items
                'unserved-items.view',
                'unserved-items.fulfill',


                'opening-inventories.view',
                'opening-inventories.create',
                // Physical Inventory Counts
                'physical-inventory-counts.view',

                'reports.view',
            ],

            /*
            |--------------------------------------------------------------------------
            | Purchaser
            |--------------------------------------------------------------------------
            */

            'Purchaser' => [
                'dashboard.view',

                'items.view',
                'items.manage-prices',
                
                'uoms.view',
                'categories.view',
                'suppliers.view',
                'suppliers.create',
                'suppliers.update',
                'suppliers.manage-status',
                'tax-configurations.view',

                'warehouses.view',

                'brands.view',
                'brands.create',
                'brands.update',
                'brands.manage-status',

                'purchase-orders.view',
                'purchase-orders.create',
                'purchase-orders.update',
                'purchase-orders.submit',

                'goods-receipts.view',
                'inventory.view',
                'opening-inventories.view',
                'inventory.reorder-level.update',
                
                'reports.view',
            ],
        ];

        foreach ($rolePermissions as $roleName => $permissionsForRole) {
            $role = Role::findByName($roleName, 'web');

            $role->syncPermissions($permissionsForRole);
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }
}