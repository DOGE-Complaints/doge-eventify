<?php

namespace App\Controllers;

use App\Organiser;
use App\Http\Controllers\Controller;
use App\OrganiserCalendar;
use App\Exceptions\ValidationHttpException;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class OrganiserCalendarController extends Controller
{
    public function show(Organiser $organiser)
    {
        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->enabled()->firstOrFail();

        if ($calendar->expired) {
            $calendar->seconds_left = 0;
            $calendar->disable();

            throw (new ModelNotFoundException)->setModel(OrganiserCalendar::class);
        }

        return response($calendar);
    }

    public function get(Organiser $organiser)
    {
        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->firstOrFail();

        if ($calendar->expired) {
            $calendar->seconds_left = 0;
            $calendar->disable();
        }

        return response($calendar);
    }

    public function store(Organiser $organiser)
    {
        return response($organiser->calendar()->firstOrCreate([]));
    }

    public function destroy(Organiser $organiser)
    {
        $calendar = $organiser->calendar()->firstOrFail();
        $calendar->delete();

        return response($calendar);
    }

    public function disable(Organiser $organiser)
    {
        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->firstOrFail();

        return response($calendar->disable());
    }

    public function enable(Organiser $organiser)
    {

        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->firstOrFail();

        return response($calendar->enable());
    }

    public function setEndDate(Organiser $organiser, $date)
    {
        $validator = \Validator::make(compact('date'), [
            'date' => "date_format:" . config('app.date_format')
        ]);

        if (!$validator->passes()) {
            throw new ValidationHttpException($validator->errors());
        }

        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->firstOrFail();

        $calendar->ends_at = $date;

        return response($calendar);
    }

    public function addDays(Organiser $organiser, $days)
    {
        /** @var OrganiserCalendar $calendar */
        $calendar = $organiser->calendar()->firstOrFail();

        return response($calendar->addDays($days));
    }
}
