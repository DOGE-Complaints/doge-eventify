<?php

namespace App\Eloquent\Observers;

use GMapsApi;
use App\City;

class CityObserver
{
    /**
     * Listen to the City creating event.
     *
     * @param  City  $city
     * @return void
     */
    public function creating(City $city)
    {
        if (!$city->point && ($coords = GMapsApi::getCoordinatesFromAddress($city->title))) {
            $city->point = "($coords->lat,$coords->lng)";
        }
    }
}