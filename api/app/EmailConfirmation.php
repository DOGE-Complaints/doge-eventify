<?php

namespace App;

use Carbon\Carbon;
use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Notifications\Notifiable;

/**
 * App\EmailConfirmation
 *
 * @property string $user_id
 * @property string $email
 * @property string $confirmation_code
 * @property bool   $expired
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereUserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereEmail($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereConfirmationCode($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $notifications
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $readNotifications
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $unreadNotifications
 * @property int $id
 * @property-read \App\User $user
 * @method static \Illuminate\Database\Query\Builder|\App\EmailConfirmation whereId($value)
 * @property array $data
 * @method static \Illuminate\Database\Eloquent\Builder|\App\EmailConfirmation whereData($value)
 */
class EmailConfirmation extends Model
{
    use Notifiable;

    /**
     * The name of the "updated at" column.
     *
     * @var string
     */
    const UPDATED_AT = null;

    /**
     * Expiration time for an confirmation code (in hours)
     *
     * @var int
     */
    protected $recreateAfter = 24;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'email', 'user_id', 'data'
    ];

    protected $casts = [
        'data' => 'array'
    ];


    protected function generateConfirmationCode()
    {
        // Generate 4 digit code, so we need to run rand
        // 4 times, because token could start with 0
        // But this is not secure at all. At all.

        return rand(0, 9) . rand(0, 9) . rand(0, 9) . rand(0, 9);
    }

    /**
     * The "booting" method of the model.
     *
     * @return void
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function (EmailConfirmation $model) {
            if (!isset($model->attributes['confirmation_code'])) {
                $confirmationCode = $model->generateConfirmationCode();
                $model->attributes['confirmation_code'] = $confirmationCode;
            }
        });
    }

    public function regenerateConfirmationCode()
    {
        return $this->update([
            'confirmation_code' => $this->generateConfirmationCode(),
            'created_at' => new Carbon()
        ]);
    }

    public function getExpiredAttribute()
    {
        return strtotime($this->created_at) + 60 * 60 * $this->recreateAfter < time();
    }

    /**
     * @return BelongsTo
     */
    public function user() : BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
