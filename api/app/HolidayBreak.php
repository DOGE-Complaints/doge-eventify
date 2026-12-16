<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use App\Eloquent\Concerns\Organising;

/**
 * App\HolidayBreak
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \App\Organiser $organiser
 * @mixin \Eloquent
 * @property int $id
 * @property string $from_date
 * @property string $to_date
 * @property int $organiser_id
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereFromDate($value)
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereToDate($value)
 * @method static \Illuminate\Database\Query\Builder|\App\HolidayBreak whereUpdatedAt($value)
 */
class HolidayBreak extends Model
{
    use Organising;
    use Translatable;

    protected $translatable = ['title'];

    protected $fillable = ['title', 'from_date', 'to_date'];

    protected $hidden = ['pivot'];

    protected $rules = [
        'from_date' => 'required|date_format_default',
        'to_date' => 'required|date_format_default',
        'organiser_id' => 'required'
    ];

    /**
     * @return BelongsToMany
     */
    public function events() : BelongsToMany
    {
        return $this->belongsToMany(Event::class);
    }
}
