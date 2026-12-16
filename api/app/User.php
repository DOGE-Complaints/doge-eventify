<?php

namespace App;

use App\Eloquent\Concerns\CanCrud;
use App\Eloquent\Concerns\HasRoles;
use App\Eloquent\Interfaces\Searchable;
use Hash;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Notifications\Notifiable;
use Illuminate\Foundation\Auth\User as Authenticatable;
use App\Notifications\ForgotPassword;
use Request;
use Shanginn\Relaqs\Eloquent\Relaqs;
use Silber\Bouncer\Database\HasRolesAndAbilities;
use Tymon\JWTAuth\Contracts\JWTSubject;
use Zizaco\Entrust\Traits\EntrustUserTrait;

/**
 * App\User
 *
 * @property int $id
 * @property string $name
 * @property string $email
 * @property string $password
 * @property string $token
 * @property bool $activated
 * @property string $remember_token
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $notifications
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $readNotifications
 * @property-read \Illuminate\Notifications\DatabaseNotificationCollection|\Illuminate\Notifications\DatabaseNotification[] $unreadNotifications
 * @method static \Illuminate\Database\Query\Builder|\App\User whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereEmail($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User wherePassword($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereActivated($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereRememberToken($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereCreatedAt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereUpdatedAt($value)
 * @mixin \Eloquent
 * @property string $interface_language
 * @property-read \App\EmailConfirmation $confirmation
 * @method static \Illuminate\Database\Query\Builder|\App\User whereFirstName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereLastName($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereInterfaceLanguage($value)
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\OAuthIdentity[] $socials
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Organiser[] $organisers
 * @property Organiser|mixed $chosen_organiser
 * @property array $languages
 * @method static \Illuminate\Database\Query\Builder|\App\User whereLanguages($value)
 * @property string $sign_up_geo
 * @property string $last_seen_geo
 * @property string $sign_up_ip
 * @property string $last_seen_ip
 * @property-read bool $organisers_count
 * @method static \Illuminate\Database\Query\Builder|\App\User whereLastSeenGeo($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereLastSeenIp($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereSignUpGeo($value)
 * @method static \Illuminate\Database\Query\Builder|\App\User whereSignUpIp($value)
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Role[] $roles
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Vote[] $votes
 * @property-read string|null $interface_locale
 * @method static \Illuminate\Database\Eloquent\Builder|\App\User withRole($role)
 * @property-read array|null $organisers_ids
 */
class User extends Authenticatable implements JWTSubject, Searchable
{
    use HasRoles;
    use Relaqs;
    use Notifiable;
    use CanCrud;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'name',
        'interface_language',
        'languages',
    ];

    protected $casts = [
        'languages' => 'array',
    ];

    protected $appends = [
        'organisersCount',
        'organisersIds'
    ];

    protected $with = [];

    protected $token;

    /**
     * The attributes that should be hidden for arrays.
     *
     * @var array
     */
    protected $hidden = [
        'password', 'remember_token', 'token'
    ];

    /**
     * @param $token
     *
     * @return string
     */
    public function setTokenAttribute($token)
    {
        $this->token = $token;

        return $this->token;
    }

    public function getTokenAttribute()
    {
        return $this->token ?? $this->setTokenAttribute(\JWTAuth::fromUser($this));
    }

    /**
     * Returns organisers count for this user;
     *
     * @return int
     */
    public function getOrganisersCountAttribute()
    {
        return $this->organisers()->count();
    }

    /**
     * Returns organisers ids for this user;
     *
     * @return array|null
     */
    public function getOrganisersIdsAttribute()
    {
        return $this->organisers()->pluck('id');
    }

    /**
     * Automatically creates hash for the user password.
     *
     * @param  string  $value
     * @return void
     */
    public function setPasswordAttribute($value)
    {
        $this->attributes['password'] = Hash::make($value);
    }

    public function activate()
    {
        $this->forceFill(['activated' => true])
            ->save();

        return $this;
    }

    public function deactivate()
    {
        $this->forceFill(['activated' => false])
            ->save();

        return $this;
    }

    /**
     * @param Organiser $organiser
     * @param bool $updateChosen
     * @param bool $chosen
     * @return int
     */
    public function chooseOrganiser(Organiser $organiser, bool $chosen = true, bool $updateChosen = true)
    {
        $this->chosen_organiser &&
        $updateChosen &&
        $this->organisers()
            ->updateExistingPivot($this->chosenOrganiser->id, ['chosen' => false]);

        return $this->organisers()
            ->updateExistingPivot($organiser->id, ['chosen' => $chosen]);
    }

    public function unChooseOrganiser(Organiser $organiser)
    {
        return $this->chooseOrganiser($organiser, false, false);
    }

    /**
     * @param Organiser $organiser
     * @return int
     */
    public function chooseTemporaryOrganiser(Organiser $organiser)
    {
        $this->chosenOrganiser = $organiser;

        return $this->chosenOrganiser;
    }

    /**
     * @param Organiser $organiser
     * @return Organiser|mixed
     */
    public function setChosenOrganiserAttribute(Organiser $organiser)
    {
        return $this->chooseOrganiser($organiser);
    }

    /**
     * @return Organiser|null
     */
    public function getChosenOrganiserAttribute()
    {
        return $this->chosenOrganiser ?? $this->organisers()->wherePivot('chosen', '=', true)
                    ->get()->first();
    }

    /**
     * Send the password reset notification.
     *
     * @param  string  $token
     * @return void
     */
    public function sendPasswordResetNotification($token)
    {
        $this->notify(new ForgotPassword($token));
    }

    /**
     * @return HasOne
     */
    public function confirmation() : HasOne
    {
        return $this->hasOne(EmailConfirmation::class);
    }

    /**
     * @return HasMany
     */
    public function socials() : HasMany
    {
        return $this->hasMany(OAuthIdentity::class);
    }

    /**
     * @return HasMany
     */
    public function votes() : HasMany
    {
        return $this->hasMany(Vote::class);
    }

    /**
     * @return BelongsToMany
     */
    public function organisers() : BelongsToMany
    {
        return $this
            ->belongsToMany(Organiser::class)
            ->select([
                'id',
                'name', 'alias',
                'published', 'status',
                'created_at', 'created_by',
                'updated_at', 'updated_by',
                'organiser_user.chosen'
            ]);
    }

    /**
     * Get the identifier that will be stored in the subject claim of the JWT.
     *
     * @return mixed
     */
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    /**
     * Return a key value array, containing any custom claims to be added to the JWT.
     *
     * @return array
     */
    public function getJWTCustomClaims()
    {
        return [
            'email' => $this->email
        ];
    }

    /**
     * Return preferred interface language if set
     *
     * @return string|null
     */
    public function getLocale()
    {
        $locale = null;

        if ($this->interface_language) {
            $locale = strtolower($this->interface_language);
        } elseif (is_array($this->languages)) {
            $locale = strtolower(current($this->languages));
        }

        return $locale;
    }

    public static function addSearchScope(string $search)
    {
        static::addGlobalScope(function (Builder $builder) use ($search) {
            $builder->whereRaw("lower(email) LIKE lower(?)", ["%$search%"]);

            if (is_numeric($search)) {
                $builder->orWhere("id", "=", (int) $search);
            }
        });
    }

    public static function getFilterFields()
    {
        return [];
    }
}
