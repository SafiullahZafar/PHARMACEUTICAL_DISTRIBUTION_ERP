<?php

namespace App\Providers;

use App\Domains\Tenancy\Services\CompanyContext;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(CompanyContext::class, fn () => new CompanyContext());
    }

    public function boot(): void
    {
        //
    }
}
