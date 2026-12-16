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
 * App\Tag
 *
 * @property-read NestedsetCollection|\App\Tag[] $children
 * @property-read \Illuminate\Database\Eloquent\Collection|\App\Event[] $events
 * @property-read \App\Tag $parent
 * @property-write mixed $parent_id
 * @method static \Illuminate\Database\Query\Builder|\App\Tag d()
 * @mixin \Eloquent
 * @property int $id
 * @property int $status
 * @property int $_lft
 * @property int $_rgt
 * @method static \Illuminate\Database\Query\Builder|\App\Tag whereId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Tag whereLft($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Tag whereParentId($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Tag whereRgt($value)
 * @method static \Illuminate\Database\Query\Builder|\App\Tag whereStatus($value)
 * @property bool $published
 * @method static \Illuminate\Database\Query\Builder|\App\Tag wherePublished($value)
 * @property int|null $published_by
 * @property string|null $published_at
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Tag published()
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Tag wherePublishedAt($value)
 * @method static \Illuminate\Database\Eloquent\Builder|\App\Tag wherePublishedBy($value)
 */
class Tag extends Model
{
    use Publishstamps;

    use NodeTrait;
    use Translatable;
    use HasPublishStatus;

    protected $translatable = ['title'];

    protected $fillable = ['title', 'parent_id'];

    protected $hidden = ['pivot'];

    protected $rules = [
        'title' => 'required'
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
