<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;

/**
 * App\PlaceMembership
 *
 * @property-read \App\Place $place
 * @mixin \Eloquent
 * @property int $id
 * @property int $place_id
 * @method static \Illuminate\Database\Query\Builder|\App\PlaceMembership whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PlaceMembership wherePlaceId($value)
 */
class PlaceMembership extends Model
{
    use Translatable;

    protected $translatable = ['title', 'description'];

    protected $fillable = [
        'title',
        'description',
        'place_id',
    ];

    protected $hidden = ['pivot'];

    /**
     * @return BelongsTo
     */
    public function place() : BelongsTo
    {
        return $this->belongsTo(Place::class);
    }
}
