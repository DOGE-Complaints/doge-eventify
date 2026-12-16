<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Statusstamps;
use App\Eloquent\Media;
use App\Eloquent\Concerns\HasPublishStatus;
use App\Eloquent\Concerns\HasRating;
use App\Eloquent\Concerns\HasReviewStatus;

use Auth;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Request;
use Shanginn\Postgresql\Eloquent\Builder;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use Wildside\Userstamps\Userstamps;

use Spatie\MediaLibrary\HasMedia\HasMediaTrait;
use Spatie\MediaLibrary\HasMedia\HasMedia;

/**
 * App\Organiser
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Location[] $locations
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Place[] $places
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\User[] $users
 * @mixin \Eloquent
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Contact[] $contacts
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\HolidayBreak[] $holidayBreaks
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\PaymentOption[] $paymentOptions
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\PriceCategory[] $priceCategories
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Url[] $urls
 * @property int $id
 * @property array $title
 * @property int $status
 * @property int $created_by
 * @property int $updated_by
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Eloquent\Media[] $media
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereCreatedBy($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereSlug($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereStatus($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereTitle($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereUpdatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereUpdatedBy($value)
 * @property string $name
 * @property string $alias
 * @property array $activity_types
 * @property array $languages
 * @property int $cover_media_id
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\User[] $followers
 * @property-read float $rating
 * @property-read Vote|null $vote
 * @property-read int $votes_count
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Eloquent\Media[] $images
 * @property-read \Kalnoy\Nestedset\Collection|\App\Tag[] $tags
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\VideoUrl[] $videoUrls
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Vote[] $votes
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereActivityTypes($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereAlias($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereCoverMediaId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereLanguages($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Organiser whereName($value)
 * @property bool $published
 * @property-read mixed $follow
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser approved()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser published()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser wherePublished($value)
 * @property string|null $demo_lang
 * @property int|null $status_changed_by
 * @property string|null $status_changed_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser whereDemoLang($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser whereStatusChangedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Organiser whereStatusChangedBy($value)
 * @property-read \App\OrganiserCalendar $calendar
 * @property string|null $slug
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Affiche[] $affiches
 * @property-read mixed $formats
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Form[] $forms
 */
class Organiser extends Model implements HasMedia
{
    use Userstamps;
    use Statusstamps;
    use HasMediaTrait;
    use Translatable;
    use HasReviewStatus;
    use HasPublishStatus;
    use HasRating;

    protected $translatable = ['title', 'description'];

    protected $fillable = [
        'name',
        'title', 'alias',
        'activity_types',
        'languages',
        'cover_media_id',
        'affiche_id'
    ];

    protected $casts = [
        'languages' => 'array',
        'activity_types' => 'array',
    ];

    protected $hidden = ['pivot', 'slug'];

    protected $rules = [
        'alias' => 'unique',
        'cover_media_id' => 'org_media_exists|nullable',
        'images.*' => 'org_media_exists|nullable',
        'activity_types.*' => 'enum_class:ActivityTypeEnum',
        'languages.*' => 'lang_iso',
    ];

    protected $without = ['pivot'];

    protected $appends = [
        'rating',
        'vote',
        'votesCount',
        'follow'
    ];

    /**
     * @return BelongsToMany
     */
    public function users()
    {
        return $this->belongsToMany(User::class);
    }

    /**
     * @return BelongsToMany
     */
    public function followers()
    {
        return $this->belongsToMany(User::class, 'organiser_follower');
    }

    public function calendar()
    {
        return $this->hasOne(OrganiserCalendar::class);
    }

    /**
     * @return HasMany
     */
    public function locations() : HasMany
    {
        return $this->hasMany(Location::class);
    }

    /**
     * @return HasManyThrough
     */
    public function places() : HasManyThrough
    {
        //TODO: check hasManyThrough with belongsToThrough in EventLocation::place()
        return $this->hasManyThrough(Place::class, Location::class);
    }

    /**
     * @return HasMany
     */
    public function contacts() : HasMany
    {
        return $this->hasMany(Contact::class);
    }

    /**
     * @return HasMany
     */
    public function holidayBreaks() : HasMany
    {
        return $this->hasMany(HolidayBreak::class);
    }

    /**
     * @return HasMany
     */
    public function paymentOptions() : HasMany
    {
        return $this->hasMany(PaymentOption::class);
    }

    /**
     * @return HasMany
     */
    public function priceCategories() : HasMany
    {
        return $this->hasMany(PriceCategory::class);
    }

    /**
     * @return HasMany
     */
    public function urls() : HasMany
    {
        return $this->hasMany(Url::class);
    }

    /**
     * @return HasMany
     */
    public function videoUrls() : HasMany
    {
        return $this->hasMany(VideoUrl::class);
    }

    /**
     * @return HasMany
     */
    public function events() : HasMany
    {
        return $this->hasMany(Event::class);
    }

    /**
     * @return BelongsToMany
     */
    public function tags() : BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    /**
     * @return BelongsToMany
     */
    public function images() : BelongsToMany
    {
        return $this->BelongsToMany(Media::class, 'organiser_media');
    }

    /**
     * @return BelongsToMany
     */
    public function affiches() : BelongsToMany
    {
        return $this->BelongsToMany(Affiche::class);
    }

    /**
     * @return HasMany
     */
    public function forms() : HasMany
    {
        return $this->hasMany(Form::class);
    }

    public function registerMediaConversions(\Spatie\MediaLibrary\Models\Media $media = null)
    {
        $format = 'jpg';

        foreach (config('medialibrary.thumbnails') as $size => $dimensions) {
            $this->addMediaConversion($size)
                ->width($dimensions[0])
                ->height($dimensions[1])
                ->format($format)
                ->quality(100);

            $this->addMediaConversion('details-' . $size)->format($format);
            $this->addMediaConversion('card-' . $size)->format($format);
        }

        $this->addMediaConversion('tiny')
            ->width(45)
            ->height(45)
            ->format('jpg')
            ->quality(1);
    }

    public function getFollowAttribute()
    {
        return ($user = Auth::user()) ? !!$this->followers()->where('user_id', $user->id)->count() : null;
    }

    public function getFormatsAttribute()
    {
        $formatIds = \DB::table('events')
            ->select('format_id')
            ->where('organiser_id', $this->id)
            ->get()->pluck('format_id')->toArray();

        return Format::findMany($formatIds);
    }

    public function generateAlias()
    {
        $digits = 7;

        do {
            $alias = 'P' . rand(pow(10, $digits - 1), pow(10, $digits) - 1);
        } while ($this->whereAlias($alias)->exists());

        $this->alias = $alias;
        $this->save();

        return $this->alias;
    }

    public function isDemo()
    {
        return !is_null($this->demo_lang);
    }
}
