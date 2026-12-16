<?php

namespace App\Eloquent\Observers;

use App\Mail\TableData;
use App\OrganiserCalendar;
use Carbon\Carbon;

class OrganiserCalendarObserver
{
    /**
     * Listen to the Organiser Calendar creating event.
     *
     * @param OrganiserCalendar $calendar
     */
    public function creating(OrganiserCalendar $calendar)
    {
        $calendar->seconds_left = OrganiserCalendar::TRIAL_PERIOD;
        $calendar->enabled  = true;
        $calendar->enabled_at = Carbon::now()->toDateTimeString();

        $this->sendMail($calendar);
    }

    /**
     * Listen to the OrganiserCalendar saving event.
     *
     * @param OrganiserCalendar $calendar
     */
    public function updating(OrganiserCalendar $calendar)
    {
        if ($calendar->exists) {
            if ($calendar->isDirty('enabled')) {
                if ($calendar->enabled === true) {
                    $calendar->enabled_at = Carbon::now()->toDateTimeString();

                    $this->sendMail($calendar);
                } else {
                    $calendar->seconds_left = max($calendar->seconds_left - $calendar->seconds_passed, 0);

                    $calendar->enabled_at = null;
                }
            }
        }
    }

    private function sendMail(OrganiserCalendar $calendar)
    {
        $emailData = [
            'organiserId' => $calendar->organiser_id,
            'calendarId' => $calendar->id,
            'endsAt' => $calendar->ends_at,
            'link' => \Request::root() . '/my-calendar/' . $calendar->organiser_id,
        ];

        \Mail::to(config('app.email'))->send(new TableData('Calendar enabled', $emailData));
    }
}