<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Statusstamps;
use App\Eloquent\Concerns\HasPublishStatus;
use App\Eloquent\Concerns\HasRating;
use App\Eloquent\Concerns\HasReviewStatus;
use App\Eloquent\Media;

use Carbon\Carbon;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Collection;
use Mail;
use Relaqser;

use App\Enums\ReviewStatusEnum;
use App\Mail\EventReview;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use App\Eloquent\Concerns\Userstamps;
use App\Eloquent\Concerns\Organising;

use Spatie\MediaLibrary\HasMedia\HasMediaTrait;
use Spatie\MediaLibrary\HasMedia\HasMedia;

/**
 * App\Event
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Contact[] $contacts
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\HolidayBreak[] $holidayBreaks
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\EventInstance[] $instances
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Location[] $locations
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\PriceGroup[] $priceGroups
 * @property-read \Kalnoy\Nestedset\Collection|\App\Tag[] $tags
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Url[] $urls
 * @mixin \Eloquent
 * @property int $id
 * @property int $cover_media_id
 * @property string $date_from
 * @property string $date_to
 * @property float $age_from
 * @property float $age_to
 * @property bool $is_free_event
 * @property array $age_categories
 * @property array $languages
 * @property bool $published
 * @property bool $approved
 * @property int $organiser_id
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property int $created_by
 * @property int $updated_by
 * @property array $metadata
 * @property \App\Format $format
 * @property string $audience
 * @property string $adult_presence
 * @property string $scheduling_type
 * @property string $status
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Eloquent\Media[] $media
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereAdultPresence($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereAgeCategories($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereAgeFrom($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereAgeTo($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereApproved($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereAudience($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereCoverMediaId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereCreatedBy($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereDateFrom($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereDateTo($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereFormat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereIsFreeEvent($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereLanguages($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereMetadata($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event wherePublished($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereSchedulingType($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereStatus($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereUpdatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Event whereUpdatedBy($value)
 * @property-read mixed $rating
 * @property-read mixed $vote
 * @property-read User creator
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Vote[] $votes
 * @property-read mixed $votes_count
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event approved()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event published()
 * @property int|null $status_changed_by
 * @property string|null $status_changed_at
 * @property-read \App\User $editor
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event whereStatusChangedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event whereStatusChangedBy($value)
 * @property int|null $format_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event whereFormatId($value)
 * @property string|null $slug
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\TicketConfig[] $ticketConfigs
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Event whereSlug($value)
 */
class Event extends Model implements HasMedia
{
    use Translatable;
    use Organising;

    use Userstamps;
    use Statusstamps;

    use HasMediaTrait;
    use HasReviewStatus;
    use HasPublishStatus;
    use HasRating;

    protected $translatable = ['title', 'description', 'pricing_comment'];

    protected $fillable = [
        'title',
        'description',
        'format_id',
        'audience',
        'adult_presence',
        'scheduling_type',
        'metadata',
        'languages',
        'age_categories',
        'date_from',
        'date_to',
        'age_from',
        'age_to',
        'organiser_id',
        'cover_media_id',
        'is_free_event'
    ];

    protected $casts = [
        'languages' => 'array',
        'age_categories' => 'array',
        'metadata' => 'array'
    ];

    protected $hidden = [
        'approved',
    ];

    protected $with = [
        'media',
        'format',
        'contacts',
        'urls',
        'tags',
        'holidayBreaks',
        'instances',
        'locations',
        'priceGroups',
        'organiser',
        'creator'
    ];

    protected $appends = [
        'rating',
        'vote',
        'votesCount'
    ];

    protected $rules = [
        'title' => 'required',
        'format_id' => 'exists:formats,id|nullable',
        'cover_media_id' => 'org_media_exists|nullable',
        'media.*' => 'org_media_exists|nullable',
        'scheduling_type' => 'enum_class:SchedulingTypeEnum|nullable',
        'age_categories.*' => 'enum_class:AgeCategoryEnum|nullable',
        'date_from' => 'date_format_default|nullable',
        'date_to' => 'date_format_default|nullable',
        'languages.*' => 'lang_iso|nullable',
        'is_free_event' => 'bool|nullable'
    ];

    /**
     * @return BelongsToMany
     */
    public function contacts() : BelongsToMany
    {
        return $this->BelongsToMany(Contact::class);
    }

    /**
     * @return BelongsToMany
     */
    public function media() : BelongsToMany
    {
        return $this->BelongsToMany(Media::class);
    }

    /**
     * @return BelongsToMany
     */
    public function urls() : BelongsToMany
    {
        return $this->belongsToMany(Url::class);
    }

    /**
     * @return BelongsToMany
     */
    public function tags() : BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * @return BelongsTo
     */
    public function format()
    {
        return $this->belongsTo(Format::class);
    }

    /**
     * @return BelongsToMany
     */
    public function holidayBreaks() : BelongsToMany
    {
        return $this->belongsToMany(HolidayBreak::class);
    }

    /**
     * @return HasMany
     */
    public function instances() : HasMany
    {
        return $this->hasMany(EventInstance::class);
    }

    /**
     * @return BelongsToMany
     */
    public function locations() : BelongsToMany
    {
        return $this->belongsToMany(Location::class, 'event_instances')
            ->groupBy(['event_id', 'locations.id', 'location_id']);
    }

    /**
     * @return HasMany
     */
    public function ticketConfigs() : hasMany
    {
        return $this->hasMany(TicketConfig::class);
    }

    /**
     * @return BelongsToMany
     */
    public function priceGroups() : BelongsToMany
    {
        return $this->belongsToMany(PriceGroup::class, 'event_instances')
            ->groupBy(['event_id', 'price_groups.id', 'price_group_id']);
    }

    protected function handleLocationsRelationship(array $data)
    {
        return $this->handleLocationsOrPriceGroupsRelationship($data, 'locations');
    }

    protected function handlePriceGroupsRelationship(array $data)
    {
        return $this->handleLocationsOrPriceGroupsRelationship($data, 'priceGroups');
    }

    private function handleLocationsOrPriceGroupsRelationship(array $relationData, $relation)
    {
        $createdRelationships = [];

        foreach ($relationData as $data) {
            /** @var Model $relatedModel */
            $relatedModel = tap($this->getRelatedModel($relation, $data), function (Model $related) {
                $related->save();
            });

            if (is_array($data)) {
                $this->storeRelationship($data, $relatedModel, $createdRelationships);
            }
        }

        return $createdRelationships;
    }

    /**
     * Gets nearest repeat of the nearest instance (today + 1 month)
     *
     * @return EventInstance|null
     */
    public function nearestInstance()
    {
        return $this->instances->sortBy(function (EventInstance $instance) {
            return $instance->nearestRepeat();
        })->filter()->first();
    }

    public function clone()
    {
        /** @var Event $clone */
        $clone = $this->replicate([
            'status', 'published',
            'created_by', 'updated_by',
            'status_changed_by', 'status_changed_at',
            'cover_media_id'
        ]);

        $clone->setRelations([]);

        if ($this->priceGroups->count()) {
            $this->instances->values()->groupBy('price_group_id')->map(function (Collection $samePriceGroupInstances) {
                $newPriceGroup = PriceGroup::create();

                $prices = $samePriceGroupInstances->first()->priceGroup->prices->values()->map(
                    function (Price $price) use ($newPriceGroup) {
                        unset($price->id, $price->price_group_id);
                        $priceData = $price->toArray();
                        unset($priceData['price_category']);

                        return $priceData;
                    }
                )->toArray();

                $newPriceGroup->prices()->createMany($prices);

                $samePriceGroupInstances->map(function (EventInstance $instance) use ($newPriceGroup) {
                    $instance->price_group_id = $newPriceGroup->id;
                });
            });
        }

        $instances = $this->instances->values()->map(function (EventInstance $instance) {
            unset($instance->id, $instance->event_id);

            return $instance;
        })->toArray();

        $clone->fill(
            $this->getTranslatedAttributes() + [
                'instances' => $instances
            ]
        );

        $clone->save();

        foreach (['holidayBreaks', 'urls', 'contacts', 'tags'] as $relation) {
            $clone->$relation()->attach($this->$relation->pluck('id'));
        }

        $mediaIds = [];

        foreach ($this->media as $media) {
            /** @var Media $mediaClone */
            $mediaClone = $media->replicate();
            $mediaClone->save();
            $mediaIds[] = $mediaClone->id;

            if ($media->id === $this->cover_media_id) {
                $clone->cover_media_id = $mediaClone->id;
            }

            \File::copyDirectory(dirname($media->getPath()), dirname($mediaClone->getPath()));
        }

        $clone->media()->attach($mediaIds);

        $clone->save();
        $clone->load(['locations', 'media']);

        return $clone;
    }

    public function generateSlug()
    {
        $slug = str_slug(ll($this->title));
        $origSlug = $slug;
        $i = 0;

        while (Event::where('slug', '=', $slug)->where('id', '!=', $this->id)->exists()) {
            $slug = $origSlug . '-' . ++$i;
        }

        return $slug;
    }
}
