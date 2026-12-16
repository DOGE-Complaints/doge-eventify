<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\Ticket
 *
 * @property int $id
 * @property int $ticket_config_id
 * @property int $user_id
 * @property string|null $message
 * @property int $price
 * @property string $price_currency
 * @property mixed|null $form_data
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property string|null $price_per
 * @property string|null $status
 * @property int|null $client_id
 * @property-read \App\Organiser $organiser
 * @property-read \App\TicketConfig $ticketConfig
 * @property-read \App\User $user
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereClientId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereFormData($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereMessage($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket wherePrice($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket wherePriceCurrency($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket wherePricePer($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereStatus($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereTicketConfigId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Ticket whereUserId($value)
 * @mixin \Eloquent
 */
class Ticket extends Model
{
    use Organising;

    protected $fillable = [
        'ticket_config_id',
        'user_id',
        'price',
        'price_currency',
        'price_per',
        'form_data',
    ];

    protected $hidden = [
        'price',
        'price_currency',
        'price_per'
    ];

    /**
     * @return BelongsTo
     */
    public function user() : BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo
     */
    public function ticketConfig() : BelongsTo
    {
        return $this->belongsTo(TicketConfig::class);
    }
}
