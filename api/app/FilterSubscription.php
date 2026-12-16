<?php

namespace App;

use App\Eloquent\BaseModel as Model;
use App\Eloquent\Concerns\Userstamps;
use App\Eloquent\Interfaces\Searchable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * App\FilterSubscription
 *
 * @property int $id
 * @property string $filter_string
 * @property int|null $created_by
 * @property int|null $updated_by
 * @property \Carbon\Carbon|null $created_at
 * @property \Carbon\Carbon|null $updated_at
 * @property-read \App\User|null $creator
 * @property-read \App\User|null $editor
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereCreatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereCreatedBy($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereFilterString($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereUpdatedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereUpdatedBy($value)
 * @mixin \Eloquent
 * @property array $url_params
 * @method static \Illuminate\Database\Eloquent\Builder|\App\FilterSubscription whereUrlParams($value)
 */
class FilterSubscription extends Model
{
    use Userstamps;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'filter_string'
    ];

    protected $casts = [
        'url_params' => 'array'
    ];
}
