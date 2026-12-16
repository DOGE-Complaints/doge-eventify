<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Interfaces\Searchable;
use Illuminate\Database\Eloquent\Builder;

/**
 * App\AddressView
 *
 * @property int|null $id
 * @property string|null $address
 * @property array $places
 * @property array $organisers
 * @property string|null $created_at
 * @property int|null $created_by
 * @property int|null $city_id
 * @property int|null $country_id
 * @property array $creator
 * @property array $editor
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereAddress($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereCityId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereCountryId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereCreator($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereEditor($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereOrganisers($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView wherePlaces($value)
 * @mixin \Eloquent
 * @property int|null $region_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\AddressView whereRegionId($value)
 */
class AddressView extends Model implements Searchable
{
    protected $primaryKey = 'event_id';

    protected $casts = [
        'places' => 'array',
        'organisers' => 'array',
        'creator' => 'array',
        'editor' => 'array'
    ];

    public $timestamps = false;

    protected $with = [
    ];

    protected static function addRelaqsScopes()
    {
        static::addGlobalScope(function (Builder $builder) {
            //
        });
    }

    public static function addSearchScope(string $search)
    {
        $ids = \DB::table('places_lls')
            ->selectRaw('DISTINCT address_id')
            ->leftJoin('places', 'place_id', 'places.id')
            ->leftJoin('addresses', 'address_id', 'addresses.id')
            ->whereRaw(
                'title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?)',
                str_replace(' ', ' <1> ', $search) . ':*'
            )
            ->whereNotNull('address_id')
            ->get()->pluck('address_id');

        static::addGlobalScope(function (Builder $builder) use ($search, $ids) {
            $builder
                ->whereIn('id', $ids)
                ->orWhereRaw('address LIKE ?', ['%' . str_replace(' ', '%', $search) . '%']);
        });
    }
}
