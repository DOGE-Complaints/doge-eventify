<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use Illuminate\Database\Eloquent\Builder;

/**
 * App\Plan
 *
 * @mixin \Eloquent
 * @property int $id
 * @property int $duration
 * @property int|null $cost
 * @property string $starts_at
 * @property string $ends_at
 * @property bool $published
 * @property int $order
 * @property int $state
 * @property string $locale
 * @property string $currency
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property string|null $unit
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereCost($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereCurrency($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereDuration($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereEndsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereLocale($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereOrder($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereStartsAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereState($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereUnit($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereUpdatedAt($value)
 * @property int $ordering
 * @property string $currency_iso
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereCurrencyIso($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Plan whereOrdering($value)
 */
class Plan extends Model
{
    use Translatable;

    protected $fillable = ['cost'];

    protected $translatable = ['title', 'description'];

    protected static function addRelaqsScopes()
    {
        static::addGlobalScope(function (Builder $builder) {
            $builder->where('published', '=', true)->orderBy('ordering');
        });
    }
}