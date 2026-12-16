<?php

namespace App\Controllers;

use App\Address;
use Illuminate\Http\Request;

class AddressController
{
    public function makeFromGooglePlaceId(Request $request, $googlePlaceId)
    {
        return response(
            Address::firstOrCreate(['google_place_id' => $googlePlaceId], $request->all())
                ->load(['places'])
        );
    }
}