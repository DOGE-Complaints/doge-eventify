<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use App\Eloquent\Concerns\Organising;

/**
 * App\Location
 *
 * @property int $id
 * @property int $address_id
 * @property int $organiser_id
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \App\Address $address
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\PaymentOption[] $paymentOptions
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereAddressId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Location whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property string $point
 * @method static \Illuminate\Database\Query\Builder|\App\Location wherePoint($value)
 * @property int|null $place_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Location wherePlaceId($value)
 * @property-read \App\Place|null $place
 */
class Location extends Model
{
    use Translatable;
    use Organising;

    public $translatable = ['title', 'description'];

    protected $fillable = [
        'title',
        'description',
        'place_id'
    ];

    protected $with = [
        'place',
        'address',
        'paymentOptions',
    ];

    protected $hidden = [
        'point',
        'pivot'
    ];

    protected $rules = [
        'address' => 'required',
    ];

    /**
     * @return BelongsTo
     */
    public function address() : BelongsTo
    {
        return $this->belongsTo(Address::class);
    }

    /**
     * @return BelongsTo
     */
    public function place() : BelongsTo
    {
        return $this->belongsTo(Place::class);
    }

    /**
     * @return BelongsToMany
     */
    public function paymentOptions() : BelongsToMany
    {
        return $this->belongsToMany(PaymentOption::class);
    }
}
