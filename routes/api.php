<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Middleware\EnsureUserIsActive;
use App\Http\Controllers\Api\V1\CustomerController;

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
    });

});
