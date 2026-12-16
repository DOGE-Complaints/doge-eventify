<?php

namespace App;

use Api;
use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\HasPublishStatus;
use App\Eloquent\Concerns\Userstamps;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\Address
 *
 * @property int $id
 * @property int $city_id
 * @property int $place_id
 * @property string $address
 * @property string $postal_code
 * @property float $lat
 * @property float $lng
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \App\City $city
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Location[] $locations
 * @property-read \App\Place $place
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereAddress($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereCityId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address wherePlaceId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address wherePostalCode($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Address whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property string $point
 * @method static \Illuminate\Database\Query\Builder|\App\Address wherePoint($value)
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Place[] $places
 * @property string|null $google_place_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Address whereGooglePlaceId($value)
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property-read \App\User|null $creator
 * @property-read \App\User|null $editor
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Address whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Address whereUpdatedBy($value)
 */
class Address extends Model
{
    use Userstamps;

    public $fillable = [
        'city_id',
        'address',
        'postal_code',
        'point',
        'google_place_id'
    ];

    protected $hidden = [
        'pivot', 'published'
    ];

    protected $rules = [
        'address' => 'required',
        'point' => 'required'
    ];

    protected $with = [
        'city'
    ];

    protected $crudWith = [
        'places'
    ];

    protected $without = [
    ];

    /**
     * @return BelongsTo
     */
    public function city() : BelongsTo
    {
        return $this->belongsTo(City::class);
    }

    /**
     * @return hasMany
     */
    public function places() : hasMany
    {
        return $this->hasMany(Place::class);
    }

    /**
     * @return HasMany
     */
    public function locations() : HasMany
    {
        return $this->hasMany(Location::class);
    }

    public function handleCityRelationship($data)
    {
        // Get Organiser id from X-Organiser-Id
        if (($organiserId = Api::getOrganiserIdFromRequest())
            && Organiser::find($organiserId)->isDemo()
        ) {
            return [];
        }

        is_string($data) && $data = ['title' => $data];

        // First we attempt to find City by id
        /** @var City $city */
        if (($city = $this->getRelatedModel('city', $data)) && $city->exists) {
            $city->save();
        } // Then we search by title
        elseif (is_array($data) && isset($data['title'])) {
            $city = City::updateOrCreate(['title' => $data['title']], $data);
        }

        $createdRelationships = [];

        if ($city) {
            $this->city()->associate($city);

            if (is_array($data)) {
                $this->storeRelationship($data, $city, $createdRelationships);
            }
        }

        return $createdRelationships;
    }

    public function nearestCity()
    {
        $earthRadius = 6371;
        $addressPoint = (object) ['lat' => $this->lat, 'lng' => $this->lng];

        $citiesByDistances = City::all()->sortBy(function (City $city) use ($addressPoint, $earthRadius) {
            $x = ($city->lng - $addressPoint->lng) * cos(($addressPoint->lat + $city->lat) / 2);
            $y = $city->lat - $addressPoint->lat;

            return sqrt($x * $x + $y * $y) * $earthRadius;
        });

        return $citiesByDistances->first();
    }

    public function getLatAttribute()
    {
        return ($point = $this->point) ? (float) substr(explode(',', $point)[0], 1) : null;
    }

    public function getLngAttribute()
    {
        return ($point = $this->point) ? (float) substr(explode(',', $point)[1], 0, -1) : null;
    }
}
