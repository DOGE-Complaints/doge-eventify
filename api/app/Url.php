<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * App\Url
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \App\Organiser $organiser
 * @mixin \Eloquent
 * @property int $id
 * @property string $title
 * @property string $url
 * @property int $organiser_id
 * @method static \Illuminate\Database\Query\Builder|\App\Url whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Url whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Url whereTitle($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Url whereUrl($value)
 */
class Url extends Model
{
    use Organising;

    protected $fillable = ['title', 'url', 'type'];

    protected $hidden = ['pivot'];

    public $timestamps = false;

    protected $rules = [
        'url' => 'required'
    ];

    /**
     * @return BelongsToMany
     */
    public function events() : BelongsToMany
    {
        return $this->belongsToMany(Event::class);
    }
}
