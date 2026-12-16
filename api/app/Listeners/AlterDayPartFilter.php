<?php

namespace App\Listeners;


use App\Enums\SchedulingTypeEnum;
use Illuminate\Database\Eloquent\Builder;
use Shanginn\Relaqs\Events\AfterQueryExecuted;
use Shanginn\Relaqs\Events\BeforeQueryExecuted;

class AlterDayPartFilter
{
    private $dayParts = [
        '1' => ['00:00:00', '11:59:59'],
        '2' => ['12:00:00', '17:59:59'],
        '3' => ['18:00:00', '23:59:59'],
    ];

    public function handle(AfterQueryExecuted $event)
    {
        if ($event->column === 'day_part') {
            $event->query->orWhere(function (Builder $query) use ($event) {
                $query->where('scheduling_type', '=', SchedulingTypeEnum::EXHIBITION);
                $query->where(function (Builder $query) use ($event) {
                    foreach ((array) $event->value as $dayPart) {
                        $query->orWhereRaw(
                            "(starts_at, (duration || ' minutes')::INTERVAL) OVERLAPS (?::TIME, ?::TIME)",
                            [$this->dayParts[$dayPart][0], $this->dayParts[$dayPart][1]]
                        );
                    }
                });
            });
        }
    }
}