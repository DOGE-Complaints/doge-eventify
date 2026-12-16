<?php

namespace App\Support;

use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Request;
use App\Organiser;

class Api
{
    /**
     * @return int|null
     */
    public function getOrganiserIdFromRequest()
    {
        // Organiser ID could be passed through X-Organiser-Id header
        $organiserId = Request::header('X-Organiser-Id');

        if (is_null($organiserId)) {
            // Or we can look in the route params
            $organiserParam = Request::route('organiser') ?? Request::route('item');

            if ($organiserParam instanceof Organiser) {
                $organiserId = $organiserParam->id;
            } elseif (!is_null(Request::route())) {
                $organisingItem = collect(Request::route()->parameters)->filter(function ($elem) {
                    return in_array(Organising::class, class_uses($elem));
                })->first();

                if (!is_null($organisingItem)) {
                    $organiserId = $organisingItem->organiser_id;
                }
            }
        } else {
            // Just type casting. Skipped if id is null
            $organiserId = (int) $organiserId;
        }

        return $organiserId;
    }

    /**
     * @return Organiser|null
     *
     */
    public function getOrganiserFromRequest()
    {
        if (is_null($id = $this->getOrganiserIdFromRequest())) {
            return null;
        }

        return Organiser::find($id);
    }

    /**
     * @return Organiser
     *
     * @throws ModelNotFoundException
     */
    public function getOrganiserFromRequestOrFail()
    {
        if (!$org = Organiser::find($organiserId = $this->getOrganiserIdFromRequest())) {
            throw (new ModelNotFoundException)->setModel(Organiser::class, $organiserId ?? 'null');
        }

        return $org;
    }
}