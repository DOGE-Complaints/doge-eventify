<?php

namespace App\Controllers;

use App\Address;
use App\Place;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Auth;
use Illuminate\Http\Request;

class PlaceController
{
    public function setAddress(Place $place, Address $address)
    {
        $place->address()->associate($address)->save();

        return response($place);
    }

    public function removeAddress(Place $place)
    {
        $place->address()->dissociate()->save();

        return response($place);
    }

    public function getAddress(Place $place)
    {
        return response($place->address);
    }

    /**
     * Publishing event
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function publish(Place $place)
    {
        if (!\Auth::user()->canUpdate($place)) {
            throw new AccessDeniedHttpException();
        }

        return response($place->publish());
    }

    /**
     * Unpublish event
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function unpublish(Place $place)
    {
        if (!\Auth::user()->canUpdate($place)) {
            throw new AccessDeniedHttpException();
        }

        return response($place->unpublish());
    }

    /**
     * Withdraw event review
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function withdrawReview(Place $place)
    {
        if (!Auth::user()->canUpdate($place)) {
            throw new AccessDeniedHttpException();
        }

        return response($place->withdrawReview());
    }

    /**
     * Send event to review
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function toReview(Place $place)
    {
        if (!Auth::user()->canUpdate($place)) {
            throw new AccessDeniedHttpException();
        }

        return response($place->toReview());
    }

    /**
     * Reviewing event
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function approveAndPublish(Place $place)
    {
        if (!Auth::user()->canUpdate($place)) {
            throw new AccessDeniedHttpException();
        }

        return response($place->approveAndPublish());
    }

    /**
     * Reviewing event
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function approve(Place $place)
    {
        return response($place->approve());
    }

    /**
     * Disapprove event
     *
     * @param  Place $place
     * @return \Illuminate\Http\Response
     */
    public function disapprove(Place $place)
    {
        return response($place->disapprove());
    }


    public function autoSuggestSearch(string $search, Request $request)
    {
        $request->request->add(['search' => $search]);

        if (!\Relaqser::getFieldsFromRequest()) {
            $request->request->add(['fields' => 'id,title']);
        }

        return (new CrudController)->index(new Place);
    }
}