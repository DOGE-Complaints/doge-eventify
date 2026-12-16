<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Interfaces\Searchable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\Country
 *
 * @property int $id
 * @property string $alias
 * @property int $status
 * @property string $flag
 * @property string $iso
 * @property int $language_id
 * @property int $currency_id
 * @property string $phone_code
 * @property float $lat
 * @property float $lng
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Region[] $regions
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereAlias($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereCurrencyId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereFlag($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereIso($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereLanguageId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereLat($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereLng($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country wherePhoneCode($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereStatus($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property string $locale
 * @property string $currency_iso
 * @property string $point
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereCurrencyIso($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country whereLocale($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Country wherePoint($value)
 * @property string $title
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\City[] $cities
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Country whereTitle($value)
 */
class Country extends Model implements Searchable
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'title',
        'status',
        'flag', 'iso',
        'locale',
        'currency_iso',
        'phone_code',
        'point',
    ];

    protected $hidden = [
        'status',
        'flag', 'iso',
        'locale',
        'currency_iso',
        'phone_code',
        'point',
    ];

    protected $crudWith = [
        'cities'
    ];

    public function cities() : HasMany
    {
        return $this->hasMany(City::class);
    }

    public static function addSearchScope(string $search)
    {
        static::addGlobalScope(function (Builder $builder) use ($search) {
            $builder->whereRaw('LOWER(title) LIKE ?', ['%' . mb_strtolower($search) . '%']);
        });
    }
}
