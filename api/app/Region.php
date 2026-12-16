<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\Region
 *
 * @property int $id
 * @property string $alias
 * @property int $country_id
 * @property float $lat
 * @property float $lng
 * @property string $flag
 * @property int $status
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\City[] $cities
 * @property-read \App\Country $country
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereAlias($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereCountryId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereFlag($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereStatus($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property string $slug
 * @property string $point
 * @method static \Illuminate\Database\Query\Builder|\App\Region wherePoint($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Region whereSlug($value)
 * @property string $title
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Region whereTitle($value)
 */
class Region extends Model
{
    protected $fillable = [
        'title',
        'country_id',
        'lat', 'lng',
        'flag',
        'status',
    ];

    protected $with = [
        'country'
    ];

    /**
     * @return BelongsTo
     */
    public function country() : BelongsTo
    {
        return $this->belongsTo(Country::class);
    }

    /**
     * @return HasMany
     */
    public function cities() : HasMany
    {
        return $this->hasMany(City::class);
    }
}
