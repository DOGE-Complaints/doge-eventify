<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Userstamps;
use App\Enums\ReviewStatusEnum;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Kalnoy\Nestedset\Collection;

/**
 * App\Affiche
 *
 * @property int $id
 * @property string $alias
 * @property mixed $filter_string
 * @property array $search_config
 * @property-read \App\User $creator
 * @property-read \App\User $editor
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Organiser[] $organisers
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Place[] $places
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\User[] $users
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereAlias($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereFilterString($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereSearchConfig($value)
 * @mixin \Eloquent
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property int $created_by
 * @property int $updated_by
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Affiche whereUpdatedBy($value)
 * @property-read mixed $formats
 * @property-read mixed $organisers_ids
 * @property-read mixed $places_ids
 * @property-read mixed $tags
 */
class Affiche extends Model
{
    use Userstamps;

    public $incrementing = false;

    public $fillable = [
        'alias',
        'filter_string',
        'search_config'
    ];

    protected $casts = [
        'search_config' => 'array'
    ];

    protected $rules = [
        'alias' => 'required|unique'
    ];

    protected $with = [];

    protected $hidden = [
        'places',
        'organisers'
    ];

    protected $appends = [
        'tags',
        'formats',
        'organisersIds',
        'placesIds'
    ];

    public function users() : BelongsToMany
    {
        return $this->belongsToMany(User::class);
    }

    public function places() : BelongsToMany
    {
        return $this->belongsToMany(Place::class);
    }

    public function organisers() : BelongsToMany
    {
        return $this->belongsToMany(Organiser::class);
    }

    public function getOrganisersIdsAttribute()
    {
        return collect($this->organisers)->pluck('id');
    }

    public function getPlacesIdsAttribute()
    {
        return collect($this->places)->pluck('id');
    }

    public function getTagsAttribute()
    {
        $query = \DB::table('tags')
            ->select('tags.id')
            ->distinct()
            ->leftjoin('event_tag', 'tags.id', 'tag_id')
            ->leftJoin('event_views', 'event_id', 'event_views.id')
            ->leftJoin('event_instances', 'event_views.id', 'event_instances.event_id')
            ->leftJoin('locations', 'event_instances.location_id', 'locations.id')
            ->leftJoin('organisers', 'event_views.organiser_id', 'organisers.id')
            ->whereIn('organisers.id', collect($this->organisers)->pluck('id'))
            ->where('event_views.published', true)
            ->where('event_views.status', ReviewStatusEnum::APPROVED)
            ->whereRaw("(
                date_to >= now()::DATE
                OR (date_to IS NULL AND (scheduling_type != 'SPECIFIC_DATES' OR date_max >= now()::DATE))
            )");

        if (count($this->places) > 0) {
            $query->whereIn('place_id', collect($this->places)->pluck('id'));
        }

        $tagsIds = $query->get()->pluck('id')->toArray();

        /** @var Collection $tags  */
        $tags = Tag::wherePublished(true)->findMany($tagsIds);

        // Build tree with parents
        foreach ($tags as $tag) {
            /** @var Tag $tag */
            $currentTag = $tag;

            while ($currentTag = $currentTag->parent) {
                $tags->push($currentTag);
            }
        }

        return $tags->unique('id')->toTree()->toArray();
    }

    public function getFormatsAttribute()
    {
        $query = \DB::table('formats')
            ->select('formats.id')
            ->distinct()
            ->leftJoin('event_views', 'format_id', 'formats.id')
            ->leftJoin('event_instances', 'event_views.id', 'event_instances.event_id')
            ->leftJoin('locations', 'event_instances.location_id', 'locations.id')
            ->leftJoin('organisers', 'event_views.organiser_id', 'organisers.id')
            ->whereIn('organisers.id', collect($this->organisers)->pluck('id'))
            ->where('event_views.published', true)
            ->where('event_views.status', ReviewStatusEnum::APPROVED)
            ->whereRaw("(
                date_to >= now()::DATE
                OR (date_to IS NULL AND (scheduling_type != 'SPECIFIC_DATES' OR date_max >= now()::DATE))
            )");

        if (count($this->places) > 0) {
            $query->whereIn('place_id', collect($this->places)->pluck('id'));
        }

        $formatsIds = $query->get()->pluck('id')->toArray();

        /** @var Collection $formats  */
        $formats = Format::wherePublished(true)->findMany($formatsIds);

        // Build tree with parents
        foreach ($formats as $format) {
            /** @var Tag $format */
            $currentTag = $format;

            while ($currentTag = $currentTag->parent) {
                $formats->push($currentTag);
            }
        }

        return $formats->unique('id')->toTree()->toArray();
    }

    public function canBeUpdatedBy(User $user)
    {
        return $this->users()->where('user_id', $user->id)->exists();
    }
}
