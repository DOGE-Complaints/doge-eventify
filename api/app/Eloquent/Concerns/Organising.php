<?php

namespace App\Eloquent\Concerns;

use App\User;
use Illuminate\Database\Eloquent\Concerns\HasEvents;
use App\Eloquent\Listeners\OrganisingListener;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Organiser;

/**
 * @mixin HasEvents
 *
 *  * @property int $organiser_id
 */
trait Organising
{
    /**
     * Whether we're currently maintain organiser.
     *
     * @param bool
     */
    protected $organised = true;

    /**
     * Boot the organising trait for a model.
     *
     * @return void
     */
    public static function bootOrganising()
    {
        static::saving([OrganisingListener::class, 'handle']);
    }

    public function isOrganised()
    {
        return $this->organised;
    }

    /**
     * @return BelongsTo
     */
    public function organiser() : BelongsTo
    {
        return $this->belongsTo(Organiser::class);
    }
}