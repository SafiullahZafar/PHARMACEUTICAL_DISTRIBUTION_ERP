<?php

use App\Http\Controllers\ApiV1Controller;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    Route::get('/rider/stops', [ApiV1Controller::class, 'stops']);
    Route::post('/stops/{stop}/deliver', [ApiV1Controller::class, 'deliverStop']);
    Route::post('/collections', [ApiV1Controller::class, 'collect']);
    Route::post('/rider/location', [ApiV1Controller::class, 'pingLocation']);
});

