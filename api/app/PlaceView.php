<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Interfaces\Searchable;
use App\Exceptions\ApiException;
use Carbon\Exceptions\InvalidDateException;
use DB;
use App\Exceptions\ValidationHttpException;
use Illuminate\Database\Eloquent\Builder;
use Request;
use Carbon\Carbon;
use App\Errors\Error;
use Validator;
use App\Enums\ReviewStatusEnum;

/**
 * App\PlaceView
 *
 * @property int|null $id
 * @property string|null $address
 * @property string|null $point
 * @property array $title
 * @property array $organisers
 * @property string|null $created_at
 * @property int|null $created_by
 * @property string|null $status_changed_at
 * @property int|null $city_id
 * @property int|null $country_id
 * @property bool|null $published
 * @property string|null $status
 * @property array $creator
 * @property array $editor
 * @property mixed|null $status_changer
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereAddress($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereCityId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereCountryId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereCreator($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereEditor($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereOrganisers($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView wherePoint($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereStatusChangedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereStatusChanger($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereTitle($value)
 * @mixin \Eloquent
 * @property int|null $region_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PlaceView whereRegionId($value)
 */
class PlaceView extends Model implements Searchable
{
    protected $primaryKey = 'event_id';

    protected $casts = [
        'organisers' => 'array',
        'creator' => 'array',
        'editor' => 'array',
        'title' => 'array',
        'status_changer' => 'array'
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
            ->selectRaw('DISTINCT place_id')
            ->whereRaw(
                'title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?)',
                str_replace(' ', ' <1> ', $search) . ':*'
            )
            ->whereNotNull('place_id')
            ->get()->pluck('place_id');

        static::addGlobalScope(function (Builder $builder) use ($search, $ids) {
            $builder
                ->whereIn('id', $ids)
                ->orWhereRaw('address LIKE ?', ['%' . str_replace(' ', '%', $search) . '%']);
        });
    }
}
