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
 * App\OrganiserView
 *
 * @property int|null $id
 * @property array $title
 * @property array $description
 * @property array $users
 * @property int|null $events_count
 * @property bool $has_events
 * @property array $cities
 * @property array $countries
 * @property string|null $cover
 * @property array $tags
 * @property \Carbon\Carbon|null $created_at
 * @property int|null $created_by
 * @property \Carbon\Carbon|null $updated_at
 * @property int|null $updated_by
 * @property string|null $alias
 * @property array $languages
 * @property string|null $status
 * @property bool|null $published
 * @property array $creator
 * @property array $editor
 * @property float|null $rating
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereAlias($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCities($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCountries($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCover($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereCreator($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereDescription($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereEditor($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereEventsCount($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereHasEvents($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereLanguages($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereRating($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereTags($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereTitle($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereUpdatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereUsers($value)
 * @mixin \Eloquent
 * @property mixed|null $regions
 * @method static \Illuminate\Database\Eloquent\Builder|\App\OrganiserView whereRegions($value)
 */
class OrganiserView extends Model implements Searchable
{
    protected $primaryKey = 'event_id';

    protected $casts = [
        'title' => 'array',
        'description' => 'array',
        'countries' => 'array',
        'cities' => 'array',
        'languages' => 'array',
        'users' => 'array',
        'tags' => 'array',
        'has_events' => 'boolean',
        'creator' => 'array',
        'editor' => 'array',
    ];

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
        $ids = \DB::table('organisers_lls')
            ->select('organiser_id')
            ->whereRaw('title_lexemes @@ to_tsquery(locale_to_ts_lang(locale), ?)', str_replace(' ', ' <1> ', $search) . ':*')
            ->get()->pluck('organiser_id');

        static::addGlobalScope(function (Builder $builder) use ($search, $ids) {
            $builder
                ->whereIn('id', $ids)
                ->orWhereRaw('alias LIKE ?', ['%' . str_replace(' ', '%', $search) . '%'])
                ->orWhereIn('id', array_map('intval', explode(' ', $search)));
        });
    }
}
