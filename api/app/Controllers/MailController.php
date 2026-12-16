<?php

namespace App\Controllers;

use App\Requests\NewCityRequest;
use App\Requests\SpbRequest;
use App\Http\Controllers\Controller;
use App\Mail\NewCity;
use App\Mail\Spb;
use Mail;
use Response;

class MailController extends Controller
{
    public function newCity(NewCityRequest $request)
    {
        Mail::to(config('app.email'))->send(new NewCity(
            $request->get('city'),
            $request->get('email'),
            $request->get('message'),
            $request->get('location')
        ));

        return Response::created();
    }

    public function spb(SpbRequest $request)
    {
        Mail::to(config('app.email'))->send(new Spb(
            $request->get('email')
        ));

        return Response::created();
    }
}
