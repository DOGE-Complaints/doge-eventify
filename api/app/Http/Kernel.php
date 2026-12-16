<?php

namespace App\Http;

use App\Http\Middleware\CheckOrganiser;
use App\Http\Middleware\FilterByOrganiser;
use App\Http\Middleware\Role;
use App\Http\Middleware\UserActivated;

class Kernel extends \Illuminate\Foundation\Http\Kernel
{
    /**
     * The application's global HTTP middleware stack.
     *
     * These middleware are run during every request to your application.
     *
     * @var array
     */
    protected $middleware = [
        \Illuminate\Foundation\Http\Middleware\CheckForMaintenanceMode::class,
        \Barryvdh\Cors\HandleCors::class,
        \Shanginn\Yalt\Http\Middleware\Localization::class,
    ];

    /**
     * The application's route middleware groups.
     *
     * @var array
     */
    protected $middlewareGroups = [
        'api' => [
            //TODO: slow down
            //'throttle:6000,1',
            'locale',
            'bindings',
        ]
    ];

    /**
     * The application's route middleware.
     *
     * These middleware may be assigned to groups or used individually.
     *
     * @var array
     */
    protected $routeMiddleware = [
        'auth' => \Illuminate\Auth\Middleware\Authenticate::class,
        'auth.basic' => \Illuminate\Auth\Middleware\AuthenticateWithBasicAuth::class,
        'bindings' => \Illuminate\Routing\Middleware\SubstituteBindings::class,
        'can' => \Illuminate\Auth\Middleware\Authorize::class,
        'guest' => \App\Http\Middleware\RedirectIfAuthenticated::class,
        'throttle' => \Illuminate\Routing\Middleware\ThrottleRequests::class,
        'locale' => \Shanginn\Yalt\Http\Middleware\Localization::class,
        'request' => \App\Http\Middleware\Request::class,

        'user.activated' => UserActivated::class,
        'user.hasRole' => Role::class,
        'organiser.hasUser' => CheckOrganiser::class,
        'model.filterBy' => FilterByOrganiser::class,
    ];
}
