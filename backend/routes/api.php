<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UsersController;
use App\Http\Controllers\IncidentsController;
use App\Http\Controllers\RequestsController;
use App\Models\User;

/**
 * Check authentification
 */
Route::get('/checkAuth', function(Request $req){
    return response()->json(['user_info' => $req->user()]);
})
->middleware('auth:sanctum');

Route::post('/register', [UsersController::class, 'register']);

Route::post('/login', [UsersController::class, 'login']);

Route::post('/user/setCarPhoto', [UsersController::class, 'setCarPhoto'])
->middleware('auth:sanctum');

Route::post('/user/logout', [UsersController::class, 'log_out'])
->middleware('auth:sanctum');

Route::get('accidents', [IncidentsController::class, 'get'])
->middleware('auth:sanctum');

Route::get('accident_form', [IncidentsController::class, 'get_form_data'])
->middleware('auth:sanctum');

/**
 * Create accident
 */
Route::post('accident', [IncidentsController::class, 'create'])
->middleware('auth:sanctum');

/**
 * Edit accident
 */
Route::put('accident/{incident_id}', [IncidentsController::class, 'edit'])
->middleware('auth:sanctum');

/**
 * Close incident
 */
Route::post('accident/{incident_id}/close', [IncidentsController::class, 'closeIncident'])
->middleware('auth:sanctum');

/**
 * Get your own requests
 */
Route::get('requests', [RequestsController::class, 'getOwn'])
->middleware('auth:sanctum');

/**
 * Send a request to help
 */
Route::post('request/{incident_id}', [RequestsController::class, 'makeRequest'])
->middleware('auth:sanctum');

/**
 * React on a request
 */
Route::post('request/{request_id}/answer', [RequestsController::class, 'changeStatus'])
->middleware('auth:sanctum');
