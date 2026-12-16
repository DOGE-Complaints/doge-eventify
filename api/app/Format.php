<?php

namespace App;

use App\Eloquent\BaseModel as Model;

use App\Eloquent\Concerns\HasPublishStatus;
use App\Eloquent\Concerns\Publishstamps;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Shanginn\Yalt\Eloquent\Concerns\Translatable;
use Kalnoy\Nestedset\NodeTrait;
use Kalnoy\Nestedset\Collection as NestedsetCollection;

/**
 * App\Format
 *
 * @property int $id
 * @property int $published
 * @property int $_lft
 * @property int $_rgt
 * @property int|null $parent_id
 * @property string|null $enum_format
 * @property-read \Kalnoy\Nestedset\Collection|\App\Format[] $children
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \App\Format|null $parent
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format d()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format published()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format whereEnumFormat($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format whereId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format whereLft($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format whereParentId($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format wherePublished($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Format whereRgt($value)
 * @mixin \Eloquent
 */
class Format extends Model
{
    use Publishstamps;

    use NodeTrait;
    use Translatable;
    use HasPublishStatus;

    protected $translatable = ['title', 'description'];

    protected $fillable = ['title', 'description', 'parent_id', 'enum_format'];

    protected $hidden = ['pivot', 'published', 'description'];

    protected $rules = [
        'title' => 'required',
        'enum_format' => 'enum_class:EventFormatEnum|nullable',
    ];

    public $timestamps = false;

    /**
     * @return BelongsToMany
     */
    public function events() : BelongsToMany
    {
        return $this->belongsToMany(Event::class);
    }

    /**
     * @param null $fields
     * @return NestedsetCollection
     */
    public function transformToTree($fields = null)
    {
        return $this->get($fields)->toTree();
    }

    protected static function addRelaqsScopes()
    {
        static::addGlobalScope(function (Builder $builder) {
            $builder->where('published', '=', true);
        });
    }
}
