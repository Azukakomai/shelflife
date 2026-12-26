<?php

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PriceUnitController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StockLogController;
use App\Http\Controllers\StockMovementController;
use App\Http\Controllers\UnitController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/dashboard');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::resource('products', ProductController::class)
        ->only(['index', 'store', 'update', 'destroy']);

    Route::resource('categories', CategoryController::class)
        ->only(['store', 'update', 'destroy']);

    Route::resource('units', UnitController::class)
        ->only(['store', 'update', 'destroy']);

    Route::put('/settings/price-unit', [PriceUnitController::class, 'update'])
        ->name('settings.price-unit.update');

    Route::post('/products/{product}/stock', [StockMovementController::class, 'store'])
        ->name('products.stock.store');

    Route::get('/stock-logs', [StockLogController::class, 'index'])->name('stock-logs.index');
    Route::get('/stock-logs/export', [StockLogController::class, 'export'])->name('stock-logs.export');
});

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
