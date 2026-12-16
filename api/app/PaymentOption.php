<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * App\PaymentOption
 *
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Location[] $locations
 * @property-read \App\Organiser $organiser
 * @mixin \Eloquent
 * @property int $id
 * @property int $organiser_id
 * @property string $payment_method
 * @method static \Illuminate\Database\Query\Builder|\App\PaymentOption whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PaymentOption whereOrganiserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\PaymentOption wherePaymentMethod($value)
 * @property string|null $url
 * @method static \Illuminate\Database\Eloquent\Builder|\App\PaymentOption whereUrl($value)
 */
class PaymentOption extends Model
{
    use Organising;
    use Translatable;

    public $timestamps = false;

    protected $translatable = ['title', 'details'];

    protected $fillable = [
        'organiser_id',
        'payment_method',
        'url'
    ];

    protected $hidden = ['pivot', 'title'];

    protected $rules = [
        'organiser_id' => 'required',
        'payment_method' => 'required'
    ];

    /**
     * @return BelongsToMany
     */
    public function locations() : BelongsToMany
    {
        return $this->belongsToMany(Location::class);
    }
}
