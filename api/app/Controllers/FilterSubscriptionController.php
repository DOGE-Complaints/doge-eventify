<?php

namespace App\Controllers;

use App\FilterSubscription;
use App\Http\Controllers\Controller;

class FilterSubscriptionController extends Controller
{
    public function store(FilterSubscription $filterSubscription)
    {
        $filterSubscription->url_params = \Request::all();
        $filterSubscription->save();

        return response($filterSubscription);
    }
}
