<?php

namespace App\Eloquent\Concerns;

use App\Enums\ReviewStatusEnum;
use App\Mail\EventReview;
use App\Vote;
use Auth;
use Mail;

/**
 * @mixin \Shanginn\Postgresql\Eloquent\Model
 */
trait HasRating
{

    /**
     * @return float
     */
    public function getRatingAttribute()
    {
        return round((float) $this->votes()->avg('vote'), 3);
    }

    /**
     * @return Vote|null
     */
    public function getVoteAttribute()
    {
        return ($user = Auth::user()) ?
            $this->votes()->whereUserId($user->id)->first() : null;
    }

    /**
     * @return int
     */
    public function getVotesCountAttribute()
    {
        return $this->votes()->count();
    }

    /**
     * @return \Illuminate\Database\Eloquent\Relations\MorphMany
     */
    public function votes()
    {
        return $this->morphMany(Vote::class, 'voteable');
    }
}