<?php

use App\Http\Controllers\Api\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Api\Auth\ForgotPasswordController;
use App\Http\Controllers\Api\Auth\RegisteredUserController;
use App\Http\Controllers\Api\Administration\CompanyProfileController;
use App\Http\Controllers\Api\Administration\DepartmentController;
use App\Http\Controllers\Api\Administration\DesignationController;
use App\Http\Controllers\Api\Administration\PermissionController;
use App\Http\Controllers\Api\Administration\RoleController;
use App\Http\Controllers\Api\Administration\UserController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ProductManagement\ProductController;
use App\Http\Controllers\Api\ProductManagement\ProductMasterController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthenticatedSessionController::class, 'store'])
    ->middleware('guest');
Route::post('/auth/register', [RegisteredUserController::class, 'store'])
    ->middleware('guest');
Route::post('/auth/forgot-password', [ForgotPasswordController::class, 'store'])
    ->middleware('guest');

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/auth/user', [AuthenticatedSessionController::class, 'show']);
    Route::post('/auth/logout', [AuthenticatedSessionController::class, 'destroy']);
    Route::get('/dashboard/summary', DashboardController::class);

    Route::prefix('administration')->group(function (): void {
        Route::get('/company-profile', [CompanyProfileController::class, 'index']);
        Route::post('/company-profile', [CompanyProfileController::class, 'store']);
        Route::get('/company-profile/{companyProfile}', [CompanyProfileController::class, 'show']);
        Route::match(['put', 'post'], '/company-profile/{companyProfile}', [CompanyProfileController::class, 'update']);

        Route::middleware('role:Super Admin,Admin')->group(function (): void {
            Route::get('/users', [UserController::class, 'index']);
            Route::post('/users', [UserController::class, 'store']);
            Route::match(['put', 'post'], '/users/{user}', [UserController::class, 'update']);
            Route::post('/users/{user}/toggle', [UserController::class, 'toggle'])->middleware('role:Super Admin');

            Route::get('/departments', [DepartmentController::class, 'index']);
            Route::post('/departments', [DepartmentController::class, 'store']);
            Route::get('/departments/{department}', [DepartmentController::class, 'show']);
            Route::match(['put', 'post'], '/departments/{department}', [DepartmentController::class, 'update']);
            Route::post('/departments/{department}/toggle', [DepartmentController::class, 'toggle']);

            Route::get('/designations', [DesignationController::class, 'index']);
            Route::post('/designations', [DesignationController::class, 'store']);
            Route::get('/designations/{designation}', [DesignationController::class, 'show']);
            Route::match(['put', 'post'], '/designations/{designation}', [DesignationController::class, 'update']);
            Route::post('/designations/{designation}/toggle', [DesignationController::class, 'toggle']);
        });

        Route::middleware('role:Super Admin')->group(function (): void {
            Route::get('/roles', [RoleController::class, 'index']);
            Route::post('/roles', [RoleController::class, 'store']);
            Route::match(['put', 'post'], '/roles/{role}', [RoleController::class, 'update']);
            Route::get('/permissions', [PermissionController::class, 'index']);
        });
    });

    Route::middleware('role:Super Admin,Admin')->prefix('product-management')->group(function (): void {
        Route::get('/masters/{master}', [ProductMasterController::class, 'index']);
        Route::post('/masters/{master}', [ProductMasterController::class, 'store']);
        Route::match(['put', 'post'], '/masters/{master}/{id}', [ProductMasterController::class, 'update']);
        Route::post('/masters/{master}/{id}/toggle', [ProductMasterController::class, 'toggle']);

        Route::get('/products', [ProductController::class, 'index']);
        Route::post('/products', [ProductController::class, 'store']);
        Route::get('/products/{product}', [ProductController::class, 'show']);
        Route::match(['put', 'post'], '/products/{product}', [ProductController::class, 'update']);
        Route::post('/products/{product}/toggle', [ProductController::class, 'toggle']);
        Route::delete('/products/{product}/images/{image}', [ProductController::class, 'destroyImage']);
        Route::delete('/products/{product}/documents/{document}', [ProductController::class, 'destroyDocument']);
        Route::delete('/products/{product}/videos/{video}', [ProductController::class, 'destroyVideo']);
        Route::delete('/products/{product}', [ProductController::class, 'destroy']);
    });
});
