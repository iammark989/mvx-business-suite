<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\InventoryController;
use App\Http\Controllers\Api\V1\ItemController;
use App\Http\Middleware\EnsureUserIsActive;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    // Public authentication
    Route::post('/login', [AuthController::class, 'login'])
        ->name('api.v1.login');

    // Authenticated endpoints
    Route::middleware(['auth:sanctum', EnsureUserIsActive::class])->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])
            ->name('api.v1.logout');

        Route::get('/me', [AuthController::class, 'me'])
            ->name('api.v1.me');

        Route::get('/customers', [CustomerController::class, 'index'])
            ->name('api.v1.customers.index');
            
        Route::get('/customers/{customer}', [CustomerController::class, 'show'])
            ->whereNumber('customer')
            ->name('api.v1.customers.show');   
            
        Route::get('/customers/{customer}/credit', [CustomerController::class, 'credit'])
            ->whereNumber('customer')
            ->name('api.v1.customers.credit');
            
        Route::get('/items/search', [ItemController::class, 'search'])
            ->name('api.v1.items.search');
            
        Route::get('/items/search', [ItemController::class, 'search'])
            ->name('api.v1.items.search');

        Route::get('/items/{item}', [ItemController::class, 'show'])
            ->whereNumber('item')
            ->name('api.v1.items.show');
            
        Route::get('/items/barcode/{barcode}', [ItemController::class, 'showByBarcode'])
            ->name('api.v1.items.barcode');
            
        Route::get('/inventory/search', [InventoryController::class, 'search'])
            ->name('api.v1.inventory.search');   
             
    });

});
