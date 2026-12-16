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
 * App\EventView
 *
 * @property int|null $id
 * @property array $title
 * @property int|null $organiser_id
 * @property string|null $date_from
 * @property string|null $date_min
 * @property string|null $date_to
 * @property string|null $date_max
 * @property string|null $format
 * @property array $age_categories
 * @property float|null $age_from
 * @property float|null $age_to
 * @property array $languages
 * @property string|null $scheduling_type
 * @property string|null $adult_presence
 * @property bool|null $published
 * @property string|null $status
 * @property string|null $cover
 * @property array $tags
 * @property bool|null $is_free_event
 * @property string|null $_txsearch
 * @property float|null $rating
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereAdultPresence($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereAgeCategories($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereAgeFrom($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereAgeTo($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCover($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDateFrom($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDateMax($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDateMin($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDateTo($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereFormat($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereIsFreeEvent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereLanguages($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereRating($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereSchedulingType($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereTags($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereTxsearch($value)
 * @mixin \Eloquent
 * @property array $organiser
 * @property mixed|null $cities
 * @property mixed|null $countries
 * @property \Carbon\Carbon|null $created_at
 * @property int|null $created_by
 * @property \Carbon\Carbon|null $updated_at
 * @property int|null $updated_by
 * @property array $creator
 * @property array $editor
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCities($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCountries($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereCreator($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereEditor($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereOrganiser($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereUpdatedBy($value)
 * @property array $holiday_breaks
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereHolidayBreaks($value)
 * @property mixed|null $regions
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereRegions($value)
 * @property int|null $format_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereFormatId($value)
 * @property string|null $demo_lang
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDemoLang($value)
 * @property array $description
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventView whereDescription($value)
 */
class EventView extends Model implements Searchable
{
    protected $primaryKey = 'event_id';

    protected $casts = [
        'age_categories' => 'array',
        'languages' => 'array',
        'metadata' => 'array',
        'title' => 'array',
        'description' => 'array',
        'tags' => 'array',
        'organiser' => 'array',
        'creator' => 'array',
        'editor' => 'array',
        'holiday_breaks' => 'array'
    ];

    public $timestamps = false;

    protected $with = [
    ];

    protected static function addRelaqsScopes()
    {
        static::addGlobalScope(function (Builder $builder) {
            $showPastEvents = Request::get('showPastEvents', true);

            if (!$showPastEvents) {
                $builder->whereRaw("(
                    date_to >= now()::DATE
                    OR (date_to IS NULL AND (scheduling_type != 'SPECIFIC_DATES' OR date_max >= now()::DATE))
                )");
            }
        });
    }

    public static function addSearchScope(string $search)
    {
        $condition = str_replace(' ', ' <1> ', $search) . ':*';

        $ids = \DB::table('events_lls')
            ->select("event_id")
            ->whereRaw(
                'title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?) OR
                description_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?)',
                [$condition, $condition]
            )
            ->groupBy(['event_id'])
            ->get()
            ->pluck('event_id')
            ->toArray();

        static::addGlobalScope(function (Builder $builder) use ($ids) {
            $builder->whereIn('id', $ids);
        });
    }
}
