<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Plan
 *
 * @mixin \Eloquent
 * @property string $id
 * @property string|null $payment_id
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order wherePaymentId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order whereUpdatedAt($value)
 * @property string|null $product_id
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order whereProductId($value)
 * @property string|null $payment_status
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order wherePaymentStatus($value)
 * @property int $plan_id
 * @property-read \App\Plan $plan
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order wherePlanId($value)
 * @property int|null $payed_by
 * @property-read \App\User|null $payer
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Order wherePayedBy($value)
 */
class Order extends Model
{
    public $incrementing = false;

    public function plan()
    {
        return $this->belongsTo(\App\Plan::class);
    }

    public function payer()
    {
        return $this->belongsTo(\App\User::class, 'payed_by');
    }
}