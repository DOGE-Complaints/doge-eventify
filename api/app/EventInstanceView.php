<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Interfaces\Searchable;
use DB;
use App\Exceptions\ValidationHttpException;
use Illuminate\Database\Eloquent\Builder;
use Request;
use Carbon\Carbon;
use Validator;
use App\Enums\ReviewStatusEnum;

/**
 * App\EventInstanceView
 *
 * @property int $event_instance_id
 * @property int|null $event_id
 * @property array $title
 * @property string|null $date_from
 * @property string|null $date_to
 * @property string|null $starts_at
 * @property int|null $duration
 * @property string|null $date
 * @property int|null $day_part
 * @property int|null $week_day
 * @property int|null $week_number
 * @property string|null $format
 * @property array $age_categories
 * @property float|null $age_from
 * @property float|null $age_to
 * @property array $languages
 * @property string|null $scheduling_type
 * @property string|null $adult_presence
 * @property string|null $address
 * @property float|null $lat
 * @property float|null $lng
 * @property bool|null $published
 * @property string|null $status
 * @property string|null $cover
 * @property array $tags
 * @property bool|null $is_free_event
 * @property array $prices
 * @property string|null $_txsearch
 * @property int|null $place_id
 * @property string|null $postal_code
 * @property float|null $rating
 * @property int|null $organiser_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereAddress($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereAdultPresence($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereAgeCategories($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereAgeFrom($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereAgeTo($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereCover($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereDate($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereDateFrom($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereDateTo($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereDayPart($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereDuration($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereEventId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereEventInstanceId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereFormat($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereIsFreeEvent($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereLanguages($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereLat($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereLng($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereOrganiserId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView wherePlaceId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView wherePostalCode($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView wherePrices($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereRating($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereSchedulingType($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereStartsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereTags($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereTxsearch($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereWeekDay($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EventInstanceView whereWeekNumber($value)
 * @mixin \Eloquent
 */
class EventInstanceView extends Model implements Searchable
{
    protected $primaryKey = 'event_instance_id';

    protected $casts = [
        'age_categories' => 'array',
        'languages' => 'array',
        'metadata' => 'array',
        'title' => 'array',
        'description' => 'array',
        'tags' => 'array',
        'prices' => 'array',
    ];

    protected $with = [
    ];

    protected $filterFields = [
        'calc_date' => 'date'
    ];

    protected static function addRelaqsScopes()
    {
        static::addGlobalScope(function (Builder $builder) {
            $format = config('app.date_format');
            $defaultDateFrom = (new Carbon(date($format)))->toDateString();
            $defaultDateTo = (new Carbon(date($format)))->addYears(1)->toDateString();

            $dateFrom = Request::get('dateFrom', $defaultDateFrom);
            $dateTo = Request::get('dateTo', $defaultDateTo);

            $validator = Validator::make(compact('dateFrom', 'dateTo'), [
                'dateFrom' => "date_format:$format",
                'dateTo' => "date_format:$format"
            ]);

            if (!$validator->passes()) {
                throw new ValidationHttpException($validator->errors());
            }

            $columns = $builder->getQuery()->columns ?: static::getColumns();

            $dateKey = array_search('date', $columns) ?:
                array_search($builder->getQuery()->from . '.date', $columns);

            if ($dateKey !== false) {
                $columns[$dateKey] = 'calc_date AS date';
            }

            $searchKey = array_search('_txsearch', $columns) ?:
                array_search($builder->getQuery()->from . '._txsearch', $columns);

            if ($searchKey !== false) {
                unset($columns[$searchKey]);
            }

            $builder->select($columns);

            //$builder->from(DB::raw("get_events_in('$dateFrom'::date, '$dateTo'::date)"));
            $builder->crossJoin(
                DB::raw("get_repeats_for(event_instance_id, '$dateFrom'::date, '$dateTo'::date) AS calc_date")
            );

            $builder->whereRaw("(NOT calc_date <@ ANY(breaks) OR breaks IS NULL)");

            $builder->orderByRaw("
                calc_date,
                ROW_NUMBER() OVER (PARTITION BY day_part ORDER BY calc_date, starts_at),
                starts_at
            ");

            if (!Request::get('ignoreStatus', false)) {
                $builder->where('status', '=', ReviewStatusEnum::APPROVED);
            }

            $builder->where('published', '=', true);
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
            $builder->whereIn('event_id', $ids);
        });
    }
}
