<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * App\OAuthIdentity
 *
 * @mixin \Eloquent
 * @property int $id
 * @property int $user_id
 * @property string $provider_user_id
 * @property string $provider
 * @property string $token
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \App\User $user
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereUserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereProviderUserId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereProvider($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereToken($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\OAuthIdentity whereUpdatedAt($value)
 */
class OAuthIdentity extends Model
{
    protected $table = 'oauth_identities';

    protected $fillable = [
        'provider', 'provider_user_id', 'token', 'user_id'
    ];

    /**
     * @return BelongsTo
     */
    public function user() : BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
