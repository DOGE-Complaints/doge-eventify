<?php

namespace App\Controllers;

use App\City;
use App\Country;

class CityController
{
    public function listWithEventsInCountry(Country $country)
    {
        $cititesIds = \DB::table('event_instances')
            ->select('cities.id')
            ->distinct()
            ->leftJoin('locations', 'location_id', 'locations.id')
            ->leftJoin('addresses', 'address_id', 'addresses.id')
            ->leftJoin('cities', 'city_id', 'cities.id')
            ->where('country_id', $country->id)
            ->get()->pluck('id')->toArray();

        return response(City::findMany($cititesIds));
    }
}