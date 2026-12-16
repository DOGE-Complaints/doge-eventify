<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Publishstamps;
use App\Eloquent\Concerns\Statusstamps;
use App\Eloquent\Concerns\HasPublishStatus;
use App\Eloquent\Concerns\HasReviewStatus;
use App\Eloquent\Interfaces\Searchable;
use App\Exceptions\ValidationHttpException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Wildside\Userstamps\Userstamps;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use Illuminate\Database\Eloquent\Builder;

/**
 * App\Place
 *
 * @property int $id
 * @property string $image
 * @property int $city_id
 * @property int $contact_id
 * @property string $address
 * @property string $postal_code
 * @property float $lat
 * @property float $lng
 * @property int $created_by
 * @property int $updated_by
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereAddress($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereCityId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereContactId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereCreatedBy($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereImage($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place wherePostalCode($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereTranslation($key, $value, $locale = null)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereTranslationLike($key, $value, $locale = null)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereUpdatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place whereUpdatedBy($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Place withTranslation()
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Location[] $locations
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\PlaceMembership[] $memberships
 * @property string|null $status
 * @property bool $published
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Address[] $addresses
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place published()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place whereStatus($value)
 * @property int|null $address_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place whereAddressId($value)
 * @property int|null $status_changed_by
 * @property string|null $status_changed_at
 * @property int|null $published_by
 * @property string|null $published_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place approved()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place wherePublishedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place wherePublishedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place whereStatusChangedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Place whereStatusChangedBy($value)
 */
class Place extends Model implements Searchable
{
    use Userstamps;
    use Publishstamps;

    use Translatable;
    use HasPublishStatus;
    use HasReviewStatus;
    use Statusstamps;

    protected $translatable = ['title', 'description'];

    protected $fillable = [
        'title',
        'contact_id',
        'address_id'
    ];

    protected $hidden = ['pivot'];

    protected $rules = [
        'title' => 'required'
    ];

    protected $with = [
    ];

    protected $crudWith = [
        'address'
    ];

    protected $without = [
    ];

    /**
     * @return HasMany
     */
    public function memberships() : HasMany
    {
        return $this->hasMany(PlaceMembership::class);
    }

    /**
     *
     * @return belongsTo
     */
    public function address() : belongsTo
    {
        return $this->belongsTo(Address::class);
    }


    /**
     * @return HasManyThrough
     */
    public function locations() : HasManyThrough
    {
        return $this->hasManyThrough(Location::class, Address::class);
    }

    public static function addSearchScope(string $search)
    {
        $ids = \DB::table('places_lls')
            ->select('place_id')
            ->whereRaw(
                'title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?)',
                [str_replace(' ', ' <1> ', $search) . ':*']
            )
            ->get()->pluck('place_id');

        static::addGlobalScope(function (Builder $builder) use ($ids) {
            $builder->whereIn('id', $ids);
        });
    }

    public static function addRelaqsScopes()
    {
        if ($square = \Request::get('square', false)) {

            // Validate square format
            $validator = \Validator::make(compact('square'), [
                'square' => 'coords_box'
            ]);

            if (!$validator->passes()) {
                throw new ValidationHttpException($validator->errors());
            }

            // Just second validation:
            // explode, turn everything into float and join again
            $square = implode(' ', array_map(function ($coords) {
                return implode(',', array_map(function ($coord) {
                    return (float) $coord;
                }, explode(',', $coords)));
            }, explode(' ', $square)));

            $ids = \DB::table('places')
                ->leftJoin('addresses', 'addresses.id', 'address_id')
                ->select("places.id")
                ->whereRaw(
                    "point::point <@ '" . $square . "'::box"
                )
                ->groupBy(['places.id'])
                ->get()
                ->pluck('id')
                ->toArray();

            static::addGlobalScope(function (Builder $builder) use ($ids) {
                $builder->whereIn('places.id', $ids);
            });
        }
    }
}
