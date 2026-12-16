<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * App\Contact
 *
 * @property int $id
 * @property string $title
 * @property array $phones
 * @property array $emails
 * @property mixed $languages
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property int $organiser_id
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Place[] $places
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereEmails($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereLanguages($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact wherePhones($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereTitle($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Contact whereUpdatedAt($value)
 * @mixin \Eloquent
 */
class Contact extends Model
{
    use Organising;

    protected $fillable = ['title', 'phones', 'emails', 'languages'];

    protected $casts = [
        'phones' => 'array',
        'emails' => 'array',
        'languages' => 'array'
    ];

    protected $hidden = ['pivot'];

    protected $rules = [
        'organiser_id' => 'required',
    ];

    /**
     * @return BelongsToMany
     */
    public function events() : BelongsToMany
    {
        return $this->belongsToMany(Event::class);
    }

    /**
     * @return BelongsToMany
     */
    public function places() : BelongsToMany
    {
        return $this->belongsToMany(Place::class);
    }
}
