<?php

use App\Http\Controllers\Admin\BrandController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\GoodsReceiptController;
use App\Http\Controllers\Admin\InventoryStockController;
use App\Http\Controllers\Admin\ItemController;
use App\Http\Controllers\Admin\OpeningInventoryController;
use App\Http\Controllers\Admin\PhysicalInventoryCountController;
use App\Http\Controllers\Admin\PriceTypeController;
use App\Http\Controllers\Admin\PurchaseOrderController;
use App\Http\Controllers\Admin\SalesController;
use App\Http\Controllers\Admin\SupplierController;
use App\Http\Controllers\Admin\TaxConfigurationController;
use App\Http\Controllers\Admin\UnservedItemController;
use App\Http\Controllers\Admin\UomController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WarehouseController;
use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

 Route::get('/', function () {
    return redirect()->route('login');
})->name('home');

Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->group(function () {
        Route::get('/dashboard', function () {
            return Inertia::render('dashboard');
        })
            ->middleware('can:dashboard.view')
            ->name('dashboard');

           

        Route::prefix('settings')->group(function () {
            Route::get('/profile', [ProfileController::class, 'edit'])
                ->name('profile.edit');

            Route::post('/profile', [ProfileController::class, 'update'])
                ->name('profile.update');

            Route::get('/security', [SecurityController::class, 'edit'])
                ->name('security.edit');

            Route::put('/security', [SecurityController::class, 'update'])
                ->name('security.update');

            Route::get('/appearance', function () {
                    return Inertia::render('settings/appearance');
                })->name('appearance.edit');
            });

            // Admin users
            Route::get('/users', [UserController::class, 'index'])
                ->middleware('can:users.view')
                ->name('users.index');

            Route::get('/users/create', [UserController::class, 'create'])
                ->middleware('can:users.create')
                ->name('users.create');

            Route::post('/users', [UserController::class, 'store'])
                ->middleware('can:users.create')
                ->name('users.store');

            Route::get('/users/{user}/edit', [UserController::class, 'edit'])
                ->middleware('can:users.update-profile')
                ->name('users.edit');

            Route::put('/users/{user}', [UserController::class, 'update'])
                ->middleware('can:users.update-profile')
                ->name('users.update');
            
            Route::put('/users/{user}/password', [UserController::class, 'resetPassword'])
                ->middleware('can:users.reset-password')
                ->name('users.reset-password');
                
            Route::patch('/users/{user}/status', [UserController::class, 'updateStatus'])
                ->middleware('can:users.manage-status')
                ->name('users.update-status');
                
            // Unit of Measure Management
            Route::get('/uoms', [UomController::class, 'index'])
                ->middleware('can:uoms.view')
                ->name('uoms.index');

            Route::get('/uoms/create', [UomController::class, 'create'])
                ->middleware('can:uoms.create')
                ->name('uoms.create');

            Route::post('/uoms', [UomController::class, 'store'])
                ->middleware('can:uoms.create')
                ->name('uoms.store');

            Route::get('/uoms/{uom}/edit', [UomController::class, 'edit'])
                ->middleware('can:uoms.update')
                ->name('uoms.edit');

            Route::put('/uoms/{uom}', [UomController::class, 'update'])
                ->middleware('can:uoms.update')
                ->name('uoms.update');

            Route::patch('/uoms/{uom}/status', [UomController::class, 'updateStatus'])
                ->middleware('can:uoms.manage-status')
                ->name('uoms.update-status');
                
              // Category Management
            Route::get('/categories', [CategoryController::class, 'index'])
                ->middleware('can:categories.view')
                ->name('categories.index');

            Route::get('/categories/create', [CategoryController::class, 'create'])
                ->middleware('can:categories.create')
                ->name('categories.create');

            Route::post('/categories', [CategoryController::class, 'store'])
                ->middleware('can:categories.create')
                ->name('categories.store');

            Route::get('/categories/{category}/edit', [CategoryController::class, 'edit'])
                ->middleware('can:categories.update')
                ->name('categories.edit');

            Route::put('/categories/{category}', [CategoryController::class, 'update'])
                ->middleware('can:categories.update')
                ->name('categories.update');

            Route::patch('/categories/{category}/status', [CategoryController::class, 'updateStatus'])
                ->middleware('can:categories.manage-status')
                ->name('categories.update-status');   
                
            // Supplier Management
            Route::get('/suppliers', [SupplierController::class, 'index'])
                ->middleware('can:suppliers.view')
                ->name('suppliers.index');

            Route::get('/suppliers/create', [SupplierController::class, 'create'])
                ->middleware('can:suppliers.create')
                ->name('suppliers.create');

            Route::post('/suppliers', [SupplierController::class, 'store'])
                ->middleware('can:suppliers.create')
                ->name('suppliers.store');

            Route::get('/suppliers/{supplier}/edit', [SupplierController::class, 'edit'])
                ->middleware('can:suppliers.update')
                ->name('suppliers.edit');

            Route::put('/suppliers/{supplier}', [SupplierController::class, 'update'])
                ->middleware('can:suppliers.update')
                ->name('suppliers.update');

            Route::patch('/suppliers/{supplier}/status', [SupplierController::class, 'updateStatus'])
                ->middleware('can:suppliers.manage-status')
                ->name('suppliers.update-status');    

            // Warehouse Management
            Route::get('/warehouses', [WarehouseController::class, 'index'])
                ->middleware('can:warehouses.view')
                ->name('warehouses.index');

            Route::get('/warehouses/create', [WarehouseController::class, 'create'])
                ->middleware('can:warehouses.create')
                ->name('warehouses.create');

            Route::post('/warehouses', [WarehouseController::class, 'store'])
                ->middleware('can:warehouses.create')
                ->name('warehouses.store');

            Route::get('/warehouses/{warehouse}/edit', [WarehouseController::class, 'edit'])
                ->middleware('can:warehouses.update')
                ->name('warehouses.edit');

            Route::put('/warehouses/{warehouse}', [WarehouseController::class, 'update'])
                ->middleware('can:warehouses.update')
                ->name('warehouses.update');

            Route::patch('/warehouses/{warehouse}/status', [WarehouseController::class, 'updateStatus'])
                ->middleware('can:warehouses.manage-status')
                ->name('warehouses.update-status');

            Route::put('/warehouses/{warehouse}/users', [WarehouseController::class, 'assignUsers'])
                ->middleware('can:warehouses.assign-users')
                ->name('warehouses.assign-users');
                
            Route::get('/warehouses/{warehouse}/users', [WarehouseController::class, 'editUsers'])
                ->middleware('can:warehouses.assign-users')
                ->name('warehouses.users');
                
                        // Brand Management
            Route::get('/brands', [BrandController::class, 'index'])
                ->middleware('can:brands.view')
                ->name('brands.index');

            Route::get('/brands/create', [BrandController::class, 'create'])
                ->middleware('can:brands.create')
                ->name('brands.create');

            Route::post('/brands', [BrandController::class, 'store'])
                ->middleware('can:brands.create')
                ->name('brands.store');

            Route::get('/brands/{brand}/edit', [BrandController::class, 'edit'])
                ->middleware('can:brands.update')
                ->name('brands.edit');

            Route::put('/brands/{brand}', [BrandController::class, 'update'])
                ->middleware('can:brands.update')
                ->name('brands.update');

            Route::patch('/brands/{brand}/status', [BrandController::class, 'updateStatus'])
                ->middleware('can:brands.manage-status')
                ->name('brands.update-status'); 
                
            // Price Type Management
            Route::get('/price-types', [PriceTypeController::class, 'index'])
                ->middleware('can:price-types.view')
                ->name('price-types.index');

            Route::get('/price-types/create', [PriceTypeController::class, 'create'])
                ->middleware('can:price-types.create')
                ->name('price-types.create');

            Route::post('/price-types', [PriceTypeController::class, 'store'])
                ->middleware('can:price-types.create')
                ->name('price-types.store');

            Route::get('/price-types/{priceType}/edit', [PriceTypeController::class, 'edit'])
                ->middleware('can:price-types.update')
                ->name('price-types.edit');

            Route::put('/price-types/{priceType}', [PriceTypeController::class, 'update'])
                ->middleware('can:price-types.update')
                ->name('price-types.update');

            Route::patch('/price-types/{priceType}/status', [PriceTypeController::class, 'updateStatus'])
                ->middleware('can:price-types.manage-status')
                ->name('price-types.update-status');

            // Tax Configuration Management
            Route::get('/tax-configurations', [TaxConfigurationController::class, 'index'])
                ->middleware('can:tax-configurations.view')
                ->name('tax-configurations.index');

            Route::get('/tax-configurations/create', [TaxConfigurationController::class, 'create'])
                ->middleware('can:tax-configurations.create')
                ->name('tax-configurations.create');

            Route::post('/tax-configurations', [TaxConfigurationController::class, 'store'])
                ->middleware('can:tax-configurations.create')
                ->name('tax-configurations.store');

            Route::get('/tax-configurations/{taxConfiguration}/edit', [TaxConfigurationController::class, 'edit'])
                ->middleware('can:tax-configurations.update')
                ->name('tax-configurations.edit');

            Route::put('/tax-configurations/{taxConfiguration}', [TaxConfigurationController::class, 'update'])
                ->middleware('can:tax-configurations.update')
                ->name('tax-configurations.update');

            Route::patch('/tax-configurations/{taxConfiguration}/status', [TaxConfigurationController::class, 'updateStatus'])
                ->middleware('can:tax-configurations.manage-status')
                ->name('tax-configurations.update-status');

            // Item Master Management
            Route::get('/items', [ItemController::class, 'index'])
                ->middleware('can:items.view')
                ->name('items.index');

            Route::get('/items/create', [ItemController::class, 'create'])
                ->middleware('can:items.create')
                ->name('items.create');

            Route::post('/items', [ItemController::class, 'store'])
                ->middleware('can:items.create')
                ->name('items.store');

            Route::get('/items/{item}/edit', [ItemController::class, 'edit'])
                ->middleware('can:items.update')
                ->name('items.edit');

            Route::put('/items/{item}', [ItemController::class, 'update'])
                ->middleware('can:items.update')
                ->name('items.update');

            Route::patch('/items/{item}/status', [ItemController::class, 'updateStatus'])
                ->middleware('can:items.manage-status')
                ->name('items.update-status');
        
            // Inventory Stock Management
            Route::get('/inventory/stocks', [InventoryStockController::class, 'index'])
                ->middleware('can:inventory.view')
                ->name('inventory.stocks.index');
            
            Route::get('/inventory/stocks/{item}/{warehouse}', [InventoryStockController::class,'show',])
                ->middleware('can:inventory.view')
                ->name('inventory.stocks.show');   
                
            Route::patch(
                '/inventory/stocks/{item}/{warehouse}/reorder-level',
                [InventoryStockController::class, 'updateReorderLevel']
            )
                ->middleware('can:inventory.reorder-level.update')
                ->name('inventory.stocks.reorder-level.update');    
            
            // Opening Inventory Management
            Route::get('/inventory/opening-inventories', [
                OpeningInventoryController::class,
                'index',
            ])
                ->middleware('can:opening-inventories.view')
                ->name('opening-inventories.index');

            Route::get('/inventory/opening-inventories/create', [
                OpeningInventoryController::class,
                'create',
            ])
                ->middleware('can:opening-inventories.create')
                ->name('opening-inventories.create');

            Route::post('/inventory/opening-inventories', [
                OpeningInventoryController::class,
                'store',
            ])
                ->middleware('can:opening-inventories.create')
                ->name('opening-inventories.store');
                
            // Opening Inventory Import
            Route::get(
                '/inventory/opening-inventories/import',
                [OpeningInventoryController::class, 'import']
            )->middleware('can:opening-inventories.import')
                ->name('opening-inventories.import');

            Route::get(
                '/inventory/opening-inventories/import-template',
                [OpeningInventoryController::class, 'downloadImportTemplate']
            )->middleware('can:opening-inventories.import')
                ->name('opening-inventories.import-template');

            Route::post(
                '/inventory/opening-inventories/import',
                [OpeningInventoryController::class, 'uploadImport']
            )->middleware('can:opening-inventories.import')
                ->name('opening-inventories.upload-import');   


            Route::get('/inventory/opening-inventories/{openingInventory}', [
                OpeningInventoryController::class,
                'show',
            ])
                ->middleware('can:opening-inventories.view')
                ->name('opening-inventories.show');

            Route::get('/inventory/opening-inventories/{openingInventory}/edit', [
                OpeningInventoryController::class,
                'edit',
            ])
                ->middleware('can:opening-inventories.create')
                ->name('opening-inventories.edit');

            Route::put('/inventory/opening-inventories/{openingInventory}', [
                OpeningInventoryController::class,
                'update',
            ])
                ->middleware('can:opening-inventories.create')
                ->name('opening-inventories.update');

            Route::post('/inventory/opening-inventories/{openingInventory}/post', [
                OpeningInventoryController::class,
                'post',
            ])
                ->middleware('can:opening-inventories.create')
                ->name('opening-inventories.post');


            // Physical Inventory Count Management
            Route::get(
                '/inventory/physical-inventory-counts/{physicalInventoryCount}/download-template',
                [PhysicalInventoryCountController::class, 'downloadTemplate']
            )
                ->middleware('can:physical-inventory-counts.view')
                ->name('physical-inventory-counts.download-template');    

            Route::post(
                '/inventory/physical-inventory-counts/{physicalInventoryCount}/import',
                [PhysicalInventoryCountController::class, 'import']
            )
                ->middleware('can:physical-inventory-counts.view')
                ->name('physical-inventory-counts.import');

            Route::get(
                '/inventory/physical-inventory-counts',
                [
                    PhysicalInventoryCountController::class,
                    'index',
                ]
            )
                ->middleware('can:physical-inventory-counts.view')
                ->name('physical-inventory-counts.index');

        Route::post('/inventory/physical-inventory-counts/{physicalInventoryCount}/cancel',
                [PhysicalInventoryCountController::class, 'cancel']
            )->middleware('can:physical-inventory-counts.view')
            ->name('physical-inventory-counts.cancel');    

        Route::get(
            '/inventory/physical-inventory-counts/create',
            [
                PhysicalInventoryCountController::class,
                'create',
            ]
        )
            ->middleware('can:physical-inventory-counts.view')
            ->name('physical-inventory-counts.create');

        Route::post(
            '/inventory/physical-inventory-counts',
            [
                PhysicalInventoryCountController::class,
                'store',
            ]
        )
            ->middleware('can:physical-inventory-counts.view')
            ->name('physical-inventory-counts.store');


        Route::get(
            '/inventory/physical-inventory-counts/{physicalInventoryCount}',
            [
                PhysicalInventoryCountController::class,
                'show',
            ]
        )
            ->middleware('can:physical-inventory-counts.view')
            ->name('physical-inventory-counts.show');

        Route::post(
            'inventory/physical-inventory-counts/{physicalInventoryCount}/start',
            [PhysicalInventoryCountController::class, 'start']
        )->name('physical-inventory-counts.start');    

        Route::post(
            'inventory/physical-inventory-counts/{physicalInventoryCount}/post',
            [PhysicalInventoryCountController::class, 'post']
        )
            ->middleware('can:physical-inventory-counts.post')
            ->name('physical-inventory-counts.post');

        Route::get('/items/import-template', [ItemController::class, 'downloadImportTemplate'])
            ->middleware('can:items.import')
            ->name('items.import-template');

        Route::post('/items/import', [ItemController::class, 'import'])
            ->middleware('can:items.import')
            ->name('items.import');

        Route::get('/items/import', [ItemController::class, 'importPage'])
            ->middleware('can:items.import')
            ->name('items.import-page');
            
        
        // Master Data Import Hub
        Route::get('/master-data-import', function () {
            return Inertia::render('admin/master-data-import/index');
        })
            ->middleware('can:master-data-import.view')
            ->name('master-data-import.index');
        
        // Category Import
        Route::get('/categories/import-template', [CategoryController::class, 'downloadImportTemplate'])
            ->middleware('can:categories.import')
            ->name('categories.import-template');

        Route::post('/categories/import', [CategoryController::class, 'import'])
            ->middleware('can:categories.import')
            ->name('categories.import');

        Route::get('/categories/import', [CategoryController::class, 'importPage'])
            ->middleware('can:categories.import')
            ->name('categories.import-page');
        
        // Brands Import    
        Route::get('/brands/import-template', [BrandController::class, 'downloadImportTemplate'])
            ->middleware('can:brands.import')
            ->name('brands.import-template');

        Route::post('/brands/import', [BrandController::class, 'import'])
            ->middleware('can:brands.import')
            ->name('brands.import');

        Route::get('/brands/import', [BrandController::class, 'importPage'])
            ->middleware('can:brands.import')
            ->name('brands.import-page');    

        // Suppliers Import    
        Route::get('/suppliers/import-template', [SupplierController::class, 'downloadImportTemplate'])
            ->middleware('can:suppliers.import')
            ->name('suppliers.import-template');

        Route::post('/suppliers/import', [SupplierController::class, 'import'])
            ->middleware('can:suppliers.import')
            ->name('suppliers.import');

        Route::get('/suppliers/import', [SupplierController::class, 'importPage'])
            ->middleware('can:suppliers.import')
            ->name('suppliers.import-page');    
        
            // Purchase Orders Management
        Route::prefix('purchase-orders')
            ->name('purchase-orders.')
            ->group(function () {
                Route::get('/', [PurchaseOrderController::class, 'index'])
                    ->middleware('can:purchase-orders.view')
                    ->name('index');

                Route::get('/create', [PurchaseOrderController::class, 'create'])
                    ->middleware('can:purchase-orders.create')
                    ->name('create');

                Route::post('/', [PurchaseOrderController::class, 'store'])
                    ->middleware('can:purchase-orders.create')
                    ->name('store');

                Route::get('/items/search', [PurchaseOrderController::class, 'searchItems'])
                    ->middleware('can:purchase-orders.create')
                    ->name('items.search');

                Route::get('/{purchaseOrder}/edit', [PurchaseOrderController::class, 'edit'])
                    ->middleware('can:purchase-orders.update')
                    ->name('edit');

                Route::put('/{purchaseOrder}', [PurchaseOrderController::class, 'update'])
                    ->middleware('can:purchase-orders.update')
                    ->name('update');

                Route::post('/{purchaseOrder}/submit', [PurchaseOrderController::class, 'submit'])
                    ->middleware('can:purchase-orders.submit')
                    ->name('submit');

                Route::post('/{purchaseOrder}/cancel', [PurchaseOrderController::class, 'cancel'])
                    ->middleware('can:purchase-orders.cancel-draft')
                    ->name('cancel');

                Route::post('/{purchaseOrder}/close', [PurchaseOrderController::class, 'close'])
                    ->middleware('can:purchase-orders.close')
                    ->name('close');

                Route::get('/{purchaseOrder}', [PurchaseOrderController::class, 'show'])
                    ->middleware('can:purchase-orders.view')
                    ->name('show');
            });
        
            // Goods Receipts Management
            Route::prefix('goods-receipts')
                ->name('goods-receipts.')
                ->group(function () {
                    Route::get('/', [GoodsReceiptController::class, 'index'])
                        ->middleware('can:goods-receipts.view')
                        ->name('index');

                    Route::get('/create', [GoodsReceiptController::class, 'create'])
                        ->middleware('can:goods-receipts.create')
                        ->name('create');

                    Route::post('/', [GoodsReceiptController::class, 'store'])
                        ->middleware('can:goods-receipts.create')
                        ->name('store');

                    Route::get('/purchase-orders/search', [GoodsReceiptController::class, 'searchPurchaseOrders'])
                        ->middleware('can:goods-receipts.create')
                        ->name('purchase-orders.search');

                    Route::get('/purchase-orders/{purchaseOrder}/items', [GoodsReceiptController::class, 'purchaseOrderItems'])
                        ->middleware('can:goods-receipts.create')
                        ->name('purchase-order-items');

                    // Update draft or returned Goods Receipt.
                    Route::put('/{goodsReceipt}', [GoodsReceiptController::class, 'update'])
                        ->middleware('can:goods-receipts.update')
                        ->name('update');

                    // Submit Goods Receipt for Accounting verification.
                    Route::post('/{goodsReceipt}/submit', [GoodsReceiptController::class, 'submit'])
                        ->middleware('can:goods-receipts.submit')
                        ->name('submit');

                    // Accounting returns Goods Receipt for correction.
                    Route::post('/{goodsReceipt}/return', [GoodsReceiptController::class, 'returnForCorrection'])
                        ->middleware('can:goods-receipts.return')
                        ->name('return');

                    Route::post('/{goodsReceipt}/cancel', [GoodsReceiptController::class, 'cancel'])
                        ->middleware('can:goods-receipts.cancel')
                        ->name('cancel');

                    // Accounting verifies and posts inventory.
                    Route::post('/{goodsReceipt}/post', [GoodsReceiptController::class, 'post'])
                        ->middleware('can:goods-receipts.post')
                        ->name('post');

                    Route::get('/{goodsReceipt}', [GoodsReceiptController::class, 'show'])
                        ->middleware('can:goods-receipts.view')
                        ->name('show');

                    Route::get('/{goodsReceipt}/edit', [GoodsReceiptController::class, 'edit'])
                        ->middleware('can:goods-receipts.update')
                        ->name('edit');
                        
                    Route::get('/{goodsReceipt}/purchase-order-items', [GoodsReceiptController::class, 'editPurchaseOrderItems'])
                        ->middleware('can:goods-receipts.update')
                        ->name('edit-purchase-order-items');    
                });


             Route::prefix('customers')
            ->name('customers.')
            ->group(function () {
                Route::get('/', [CustomerController::class, 'index'])
                    ->name('index');

                Route::get('/create', [CustomerController::class, 'create'])
                    ->name('create');

                Route::post('/', [CustomerController::class, 'store'])
                    ->name('store');

                Route::get('/{customer}/edit', [CustomerController::class, 'edit'])
                    ->name('edit');
                
                Route::put('/{customer}', [CustomerController::class, 'update'])
                    ->name('update');
                
                Route::patch('/{customer}/status', [CustomerController::class, 'updateStatus'])
                    ->name('status');
                    
                Route::get('/{customer}', [CustomerController::class, 'show'])
                    ->name('show');    
            });

            Route::prefix('sales')->name('sales.')->group(function () {
                Route::get('/', [SalesController::class, 'index'])
                    ->middleware('can:sales-orders.view')
                    ->name('index');

                Route::get('/customers/search', [SalesController::class, 'searchCustomers'])
                    ->name('customers.search');      

                Route::get('/create', [SalesController::class, 'create'])
                    ->middleware('can:sales-orders.create')
                    ->name('create');

                Route::get('/items/search', [SalesController::class, 'searchItems'])
                    ->name('items.search');

                Route::post('/', [SalesController::class, 'store'])
                    ->middleware('can:sales-orders.create')
                    ->name('store');

                Route::get('/{sale}', [SalesController::class, 'show'])
                    ->middleware('can:sales-orders.view')
                    ->name('show');

                Route::get('/{sale}/edit', [SalesController::class, 'edit'])
                    ->middleware('can:sales-orders.update')
                    ->name('edit');

                Route::put('/{sale}', [SalesController::class, 'update'])
                    ->middleware('can:sales-orders.update')
                    ->name('update');
            });

            // Unserved Items
            Route::prefix('unserved-items')
                ->name('unserved-items.')
                ->group(function () {
                    Route::get('/', [UnservedItemController::class, 'index'])
                        ->middleware('can:unserved-items.view')
                        ->name('index');
                });

            Route::get('/{unservedItem}', [UnservedItemController::class, 'show'])
                ->middleware('can:unserved-items.view')
                ->name('show');

            Route::post('/{unservedItem}/fulfill', [UnservedItemController::class, 'fulfill'])
                ->middleware('can:unserved-items.fulfill')
                ->name('fulfill');    
            
    });