<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;

/**
 * App\PriceCategory
 *
 * @property-read \App\Organiser $organiser
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Price[] $prices
 * @mixin \Eloquent
 * @property int $id
 * @property int $organiser_id
 * @property int $age_from
 * @property int $age_to
 * @property array $age_categories
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereAgeCategories($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereAgeFrom($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereAgeTo($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PriceCategory whereUpdatedAt($value)
 */
class PriceCategory extends Model
{
    use Organising;
    use Translatable;

    protected $translatable = ['title', 'description'];

    protected $fillable = [
        'age_from',
        'age_to',
        'age_categories'
    ];

    protected $casts = [
        'age_categories' => 'array',
    ];

    protected $hidden = ['pivot'];

    protected $rules = [
        'title' => 'required',
        'organiser_id' => 'required'
    ];

    /**
     * @return HasMany
     */
    public function prices() : HasMany
    {
        return $this->hasMany(Price::class);
    }
}
