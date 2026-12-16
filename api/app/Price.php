<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Price
 *
 * @property-read \App\Currency $currency
 * @property-read \App\PriceCategory $priceCategory
 * @mixin \Eloquent
 * @property int $id
 * @property int $price_category_id
 * @property int $price_group_id
 * @property string $currency_iso
 * @property float $amount
 * @property string $per
 * @method static \Illuminate\Database\Query\Builder|\App\Price whereAmount($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Price whereCurrencyIso($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Price whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Price wherePer($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Price wherePriceCategoryId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Price wherePriceGroupId($value)
 * @property-read \App\PriceGroup $priceGroup
 */
class Price extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'amount',
        'per',
        'currency_iso',
        'price_category_id',
        'price_group_id'
    ];

    protected $hidden = ['pivot'];

    protected $with = [
        'priceCategory',
        'currency'
    ];

    protected $rules = [
        'per' => 'enum_class:PricePerEnum|nullable',
        'price_category_id' => 'exists:price_categories,id|nullable',
        'price_group_id' => 'exists:price_groups,id|nullable',
        'amount' => 'numeric|nullable',
        'currency_iso' => 'exists:currencies,iso|nullable'
    ];

    protected $casts = [
        'amount' => 'double'
    ];

    /**
     * Price category relation
     *
     * @return BelongsTo
     */
    public function priceCategory() : BelongsTo
    {
        return $this->belongsTo(PriceCategory::class);
    }

    /**
     * Price group relation
     *
     * @return BelongsTo
     */
    public function priceGroup() : BelongsTo
    {
        return $this->belongsTo(PriceGroup::class);
    }

    /**
     * Currency of this price
     *
     * @return BelongsTo
     */
    public function currency() : BelongsTo
    {
        return $this->belongsTo(Currency::class);
    }
}
