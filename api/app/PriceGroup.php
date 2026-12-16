<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\PriceGroup
 *
 * @property int $id
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Price[] $prices
 * @method static \Illuminate\Database\Query\Builder|\App\PriceGroup whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceGroup whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceGroup whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class PriceGroup extends Model
{
    protected $fillable = [''];

    protected $hidden = ['pivot'];

    protected $with = [
        'prices',
    ];

    /**
     * @return HasMany
     */
    public function prices() : HasMany
    {
        return $this->hasMany(Price::class);
    }

    /**
     * @return HasMany
     */
    public function events() : HasMany
    {
        return $this->hasMany(Event::class);
    }
}
