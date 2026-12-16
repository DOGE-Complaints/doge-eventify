<?php

namespace App\Controllers;

use App\Event;
use App\EventInstance;
use App\Requests\TicketConfigGenerateRequest;
use App\TicketConfig;
use Carbon\Carbon;

class TicketConfigController
{
    public function generate(TicketConfigGenerateRequest $request)
    {
        $instances = $request->get('instances');
        $eventId = $request->get('eventId');
        $organiserId = Event::findOrFail($eventId)->organiser_id;
        $dateFrom = $request->get('dateFrom', Carbon::today());
        $dateTo = $request->get('dateTo');
        //$formId = $request->get('formId');

        $ticketConfigs = [];

        foreach ($instances as $instanceData) {
            /** @var EventInstance $instance */
            $instance = EventInstance::findOrFail($instanceData['id']);
            $repeats = $instance->repeatsIn($dateFrom, $dateTo)->toArray();
            $fullDayEvent = !!($instanceData['fullDay'] ?? false);

            foreach ($repeats as $date) {
                $ticketConfigs[] = TicketConfig::forceCreate([
                    'event_id' => $eventId,
                    'organiser_id' => $organiserId,
                    'location_id' => $instance->location_id,
                    'capacity' => $instanceData['capacity'] ?? null,
                    'date' => $date,
                    'starts_at' => $fullDayEvent ? null : $instance->starts_at,
                    'duration' => $fullDayEvent ? null : $instance->duration
                ]);
            }
        }

        return response($ticketConfigs);
    }

    public function freeSpots(TicketConfig $ticketConfig)
    {
        return response(['freeSpots' => $ticketConfig->free_spots]);
    }
}