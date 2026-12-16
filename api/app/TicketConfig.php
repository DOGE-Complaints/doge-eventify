<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use App\Enums\TicketStatusEnum;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\TicketConfig
 *
 * @property int $id
 * @property int $event_id
 * @property int $location_id
 * @property int $organiser_id
 * @property int|null $capacity
 * @property string $date
 * @property string|null $starts_at
 * @property int|null $duration
 * @property bool $enabled
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read \App\Event $event
 * @property-read mixed $event_title
 * @property-read mixed $free_spots
 * @property-read mixed $organiser_title
 * @property-read \App\Location $location
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Ticket[] $tickets
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereCapacity($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereDuration($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereEnabled($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereEventId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereLocationId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereStartsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\TicketConfig whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property-read \App\Event $events
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Form[] $forms
 * @property-read mixed $taken_spots
 */
class TicketConfig extends Model
{
    use Organising;

    protected $fillable = [
        'event_id',
        'location_id',
        'capacity',
        'date',
        'starts_at',
        'duration',
        'enabled'
    ];

    protected $with = [
        'location',
        'forms'
    ];

    protected $appends = [
        'eventTitle',
        'organiserTitle',
        'freeSpots'
    ];

    /**
     * @return BelongsTo
     */
    public function event() : BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    /**
     * @return BelongsTo
     */
    public function location() : BelongsTo
    {
        return $this->belongsTo(Location::class);
    }

    /**
     * @return HasMany
     */
    public function tickets() : HasMany
    {
        return $this->hasMany(Ticket::class);
    }

    public function events() : BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function forms() : BelongsToMany
    {
        return $this->BelongsToMany(Form::class);
    }

    protected static function addRelaqsScopes()
    {
        if (($user = \Auth::user()) && !$user->hasRole('admin')) {
            static::addGlobalScope(function (Builder $builder) use ($user) {
                $builder->whereIn('organiser_id', $user->organisers_ids);
            });
        }
    }

    /**
     * @return int|null
     */
    public function getFreeSpotsAttribute()
    {
        return is_null($this->capacity) ? null : $this->capacity - $this->taken_spots;
    }

    public function getTakenSpotsAttribute()
    {
        return $this->tickets()->whereIn('status', [TicketStatusEnum::RESERVED, TicketStatusEnum::CONFIRMED])->count();
    }

    public function getEventTitleAttribute()
    {
        if (!$this->event) {
            return null;
        }

        $title = $this->event->title;

        // TODO: mmm? is it ok?
        unset($this->event);

        return $title;
    }

    public function getOrganiserTitleAttribute()
    {
        if (!$this->organiser) {
            return null;
        }

        $title = $this->organiser->title;

        // TODO: mmm? is it ok?
        unset($this->organiser);

        return $title;
    }
}
