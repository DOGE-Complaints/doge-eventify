<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Userstamps;
use App\Eloquent\Concerns\Uuids;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\OrganiserCalendar
 *
 * @property string $id
 * @property int $organiser_id
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property int $created_by
 * @property int $updated_by
 * @property bool $enabled
 * @property-read \App\User $creator
 * @property-read \App\User $editor
 * @property-read \App\Organiser $organiser
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereEnabled($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereUpdatedBy($value)
 * @mixin \Eloquent
 * @property int|null $seconds_left
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereSecondsLeft($value)
 * @property string|null $enabled_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar whereEnabledAt($value)
 * @property-read int $seconds_passed
 * @property-read bool $expired
 * @property string $ends_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserCalendar enabled()
 */
class OrganiserCalendar extends Model
{
    use Uuids;
    use Userstamps;

    public $incrementing = false;

    protected $crudWith = [
        'organiser'
    ];

    public $timestamps = [
        'created_at',
        'updated_at',
        'enabled_at'
    ];

    protected $appends = [
        'ends_at'
    ];

    const TRIAL_PERIOD = 15 * 24 * 60 * 60;

    /**
     * @return BelongsTo
     */
    public function organiser() : BelongsTo
    {
        return $this->belongsTo(Organiser::class);
    }

    /**
     * @return $this
     */
    public function disable()
    {
        $this->enabled = false;
        $this->save();

        return $this;
    }

    /**
     * @return $this
     */
    public function enable()
    {
        $this->enabled = true;
        $this->save();

        return $this;
    }

    /**
     * @return int
     */
    public function getSecondsPassedAttribute()
    {
        return Carbon::now()->diffInSeconds(new Carbon($this->enabled_at));
    }

    public function setEndsAtAttribute($date)
    {
        if (($end = new Carbon($date)) > ($now = Carbon::now())) {
            $this->seconds_left = $end->diffInSeconds($now);
        } else {
            $this->seconds_left = 0;
            $this->enabled = false;
        }

        $this->save();

        return $this;
    }

    public function getEndsAtAttribute()
    {
        return (new Carbon($this->enabled_at))->addSeconds($this->seconds_left)->toDateTimeString();
    }

    /**
     * @return bool
     */
    public function getExpiredAttribute()
    {
        return $this->seconds_left - $this->seconds_passed <= 0;
    }

    /**
     * Scope a query to only include enabled calendars
     *
     * @param \Illuminate\Database\Eloquent\Builder $query
     * @return \Illuminate\Database\Eloquent\Builder
     */
    public function scopeEnabled($query)
    {
        return $query->where('enabled', true);
    }

    public function addDays($days)
    {
        $this->seconds_left = $this->seconds_left + intval($days) * 60 * 60 * 24;
        $this->save();

        return $this;
    }

    public function addMonths($months)
    {
        return $this->addDays(
            (new Carbon($this->ends_at))->diffInDays((new Carbon($this->ends_at))->addMonthNoOverflow($months))
        );
    }
}