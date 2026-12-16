<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Interfaces\Searchable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\City
 *
 * @property int $id
 * @property string $alias
 * @property int $region_id
 * @property float $lat
 * @property float $lng
 * @property string $flag
 * @property int $status
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \App\Region $region
 * @method static \Illuminate\Database\Query\Builder|\App\City whereAlias($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereFlag($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereRegionId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereStatus($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Address[] $addresses
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Place[] $places
 * @property string $slug
 * @property string $point
 * @method static \Illuminate\Database\Query\Builder|\App\City wherePoint($value)
 * @method static \Illuminate\Database\Query\Builder|\App\City whereSlug($value)
 * @property int|null $country_id
 * @property string $title
 * @property-read \App\Country|null $country
 * @method static \Illuminate\Database\Eloquent\Builder|\App\City whereCountryId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\City whereTitle($value)
 * @property int|null $zoom
 * @method static \Illuminate\Database\Eloquent\Builder|\App\City whereZoom($value)
 */
class City extends Model implements Searchable
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'title',
        'region_id',
        'point',
        'flag',
        'status',
        'alias',
        'zoom'
    ];

    protected $hidden = [
        'flag',
        'status',
    ];

    protected $crudWith = [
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
    public function addresses() : HasMany
    {
        return $this->hasMany(Address::class);
    }

    public function getLatAttribute()
    {
        return ($point = $this->point) ? (float) substr(explode(',', $point)[0], 1) : null;
    }

    public function getLngAttribute()
    {
        return ($point = $this->point) ? (float) substr(explode(',', $point)[1], 0, -1) : null;
    }

    public static function addSearchScope(string $search)
    {
        static::addGlobalScope(function (Builder $builder) use ($search) {
            $builder->whereRaw('LOWER(title) LIKE ?', ['%' . mb_strtolower($search) . '%']);
        });
    }
}
