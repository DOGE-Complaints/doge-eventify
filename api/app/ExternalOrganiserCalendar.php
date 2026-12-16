<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Userstamps;
use App\Eloquent\Concerns\Uuids;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Relations\BelongsTo;


/**
 * App\ExternalOrganiserCalendar
 *
 * @property string $calendar_id
 * @property int $organiser_id
 * @property string $external_id
 * @property array $options
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read \App\OrganiserCalendar $calendar
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereCalendarId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereExternalId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereOptions($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\ExternalOrganiserCalendar whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class ExternalOrganiserCalendar extends Model
{
    public $incrementing = false;
    public $primaryKey = 'external_id';

    protected $fillable = [
        'calendar_id',
        'external_id',
        'organiser_id',
        'options'
    ];

    protected $casts = [
        'options' => 'array'
    ];

    /**
     * @return BelongsTo
     */
    public function calendar() : BelongsTo
    {
        return $this->belongsTo(OrganiserCalendar::class, 'calendar_id', 'id');
    }
}