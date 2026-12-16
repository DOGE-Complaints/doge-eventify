<?php

namespace App\Eloquent\Observers;

use App\Affiche;

class AfficheObserver
{
    /**
     * Listen to the City creating event.
     *
     * @param  Affiche $affiche
     * @return void
     */
    public function creating(Affiche $affiche)
    {
        $allIds = Affiche::all()->pluck('id');

        /** Empty while loop coz we don't need the body */
        while ($allIds->contains($affiche->id = rand(100000, 999999))); // @codingStandardsIgnoreLine
    }
}
