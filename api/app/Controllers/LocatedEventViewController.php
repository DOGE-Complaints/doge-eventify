<?php

namespace App\Controllers;

use App\LocatedEventView;
use App\EventInstanceView;
use Illuminate\Http\Request;

class LocatedEventViewController
{
    public function index(Request $request)
    {
        // Backup fields, limit and count for the LocatedEventViews
        $fields = $request->get('fields');
        $limit = \Relaqser::getLimitFromRequest();
        $count = $request->get('count');

        // We need all ids of the Instances with no(?) limit
        $request->attributes->set('fields', 'eventId');
        $request->attributes->set('limit', 0);
        $request->attributes->set('count', 0);

        $instances = collect((new CrudController)->index(new EventInstanceView)->getOriginalContent());
        $eventIds = $instances->pluck('event_id')->unique()->filter()->toArray();

        // If no events found
        if (empty($eventIds)) {
            // We need this condition to return empty result but with paginator headers
            $filter = 'eventId:<:0';
        } else {
            $filter = 'eventId:in:' . implode(' ', $eventIds);
        }

        $params = [
            'filter' => "($filter)," . $request->get('filter'),
            'limit' => $limit,
            'fields' => $fields,
            'count' => $count,
            'ignoreMissingFields' => true,
        ];

        foreach ($params as $param => $value) {
            $request->attributes->set($param, $value);
        }

        return (new CrudController)->index(new LocatedEventView);
    }
}