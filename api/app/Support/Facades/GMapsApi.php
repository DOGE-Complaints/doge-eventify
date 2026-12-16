<?php

namespace App\Support\Facades;

use Illuminate\Support\Facades\Facade;

class GMapsApi extends Facade
{
    /**
     * Get the registered name of the component.
     *
     * @return string
     */
    protected static function getFacadeAccessor()
    {
        return 'google_maps_api';
    }
}