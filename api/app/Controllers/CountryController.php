<?php

namespace App\Controllers;

use App\Country;

class CountryController
{
    public function listWithEvents()
    {
        $countriesIds = \DB::table('event_instances')
            ->select('countries.id')
            ->distinct()
            ->leftJoin('locations', 'location_id', 'locations.id')
            ->leftJoin('addresses', 'address_id', 'addresses.id')
            ->leftJoin('cities', 'city_id', 'cities.id')
            ->leftJoin('countries', 'country_id', 'countries.id')
            ->get()->pluck('id')->toArray();

        return response(Country::findMany($countriesIds));
    }
}