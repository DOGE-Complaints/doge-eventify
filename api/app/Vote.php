<?php

namespace App;

use App\Eloquent\BaseModel as Model;

/**
 * App\Vote
 *
 * @property int $id
 * @property int $voteable_id
 * @property string $voteable_type
 * @property int $user_id
 * @property int $vote
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Database\Eloquent\Model|\Eloquent $voteable
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereUpdatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereUserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereVote($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereVoteableId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Vote whereVoteableType($value)
 * @mixin \Eloquent
 */
class Vote extends Model
{
    public $fillable = [
        'voteable_id',
        'voteable_type',
        'user_id'
    ];

    public function voteable()
    {
        return $this->morphTo();
    }
}