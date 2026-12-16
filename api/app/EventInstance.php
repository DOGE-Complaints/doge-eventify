<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Eluceo\iCal\Component\Calendar;
use Eluceo\iCal\Property\Event\Geo;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Carbon\Carbon;
use DB;

/**
 * App\EventInstance
 *
 * @property int $id
 * @property int $event_id
 * @property int $location_id
 * @property int $price_group_id
 * @property string $starts_at
 * @property int $duration
 * @property string $date
 * @property int $week_day
 * @property int $week_number
 * @property-read \App\Event $event
 * @property-read \App\Location $location
 * @property-read \App\PriceGroup $priceGroup
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereDate($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereDuration($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereEventId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereLocationId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance wherePriceGroupId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereStartsAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereWeekDay($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereWeekNumber($value)
 * @mixin \Eloquent
 * @property int $day_part
 * @method static \Illuminate\Database\Query\Builder|\App\EventInstance whereDayPart($value)
 */
class EventInstance extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'location_id',
        'price_group_id',
        'event_id',
        'date',
        'week_day',
        'week_number',
        'starts_at',
        'duration',
    ];

    protected $hidden = ['pivot'];

    protected $rules = [
        'starts_at' => 'date_format:H:i:s|nullable',
        'duration' => 'numeric|between:1,1440|nullable',
        'date' => 'date_format_default|nullable'
    ];

    /**
     * @return BelongsTo
     */
    public function location() : BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    /**
     * @return BelongsTo
     */
    public function priceGroup() : BelongsTo
    {
        return $this->belongsTo(PriceGroup::class);
    }

    /**
     * @return BelongsTo
     */
    public function event() : BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * Gets collection of instance repeats in date range
     *
     * @param $dateFrom
     * @param $dateTo
     * @return \Illuminate\Support\Collection
     */
    public function repeatsIn($dateFrom, $dateTo)
    {
        if (isset($this->date)) {
            return collect((new Carbon($this->date))->between(new Carbon($dateFrom), new Carbon($dateTo))
                ? $this->date : null);
        }

        $repeats = DB::table(
            DB::raw("get_repeats_for($this->id, '$dateFrom'::date, '$dateTo'::date)")
        )->get()->pluck('get_repeats_for');

        return $repeats;
    }

    /**
     * Gets nearest repeat of the instance (today - 1 month after)
     *
     * @return string|null
     */
    public function nearestRepeat()
    {
        return $this->repeatsIn(Carbon::today(), Carbon::today()->addMonth())->first();
    }

    /**
     * Gets nearest repeat of the instance in the past (1 month before -today)
     *
     * @param int $months  How far away in the past we go
     * @return null|string
     */
    public function nearestPastRepeat($months = 1)
    {
        return $this->repeatsIn(Carbon::today()->subMonth($months), Carbon::today())->last();
    }

    /**
     * @param $date
     * @return Calendar
     */
    public function toIcal($date)
    {
        $vCalendar = new Calendar('www.evt.life');
        $vEvent = new \Eluceo\iCal\Component\Event();

        $address = $this->location->address;

        $timezone = \GMapsApi::getTimezoneFromCoordinates($address->lat, $address->lng, time());

        $start = new Carbon($date . ' ' . $this->starts_at);
        $end = $start->copy()->addMinutes($this->duration);

        $locale = \App::getLocale();
        $address = $this->location->address;
        $event = $this->event;

        $vEvent
            ->setDtStart(new \DateTime($start->toDateTimeString()))
            ->setDtEnd(new \DateTime($end->toDateTimeString()))
            ->setUseTimezone(true)
            ->setTimezoneString($timezone)
            //->setDuration($this->duration)
            ->setSummary($event->title->$locale ?? '')
            ->setDescription($event->description->$locale ?? '')
            ->setLocation($address->address);

        if (!is_null($address->point)) {
            $vGeo = new Geo($address->lat, $address->lng);

            $title = ($place = $this->location->place) ? $place->title->$locale ?? '' : '';

            $vEvent->setLocation($address->address, $title, $vGeo);
        }

        if (count($urls = $event->urls) && ($url = $urls->first()) && !is_null($url->url)) {
            $vEvent->setUrl($url->url);
        }

        $vCalendar->addComponent($vEvent);

        return $vCalendar;
    }
}
