<?php

namespace App\Eloquent;

use Pogoquent;
use Shanginn\Relaqs\Eloquent\Interfaces\Filtratable;
use Shanginn\Relaqs\Eloquent\Relaqs;
use App\Eloquent\Concerns\Observant;
use App\Eloquent\Concerns\ValidatingModelTrait;
//use App\Eloquent\Concerns\GetColumnsTrait;

/**
 * @mixin \Eloquent
 */
abstract class BaseModel extends Pogoquent implements Filtratable
{
    use Observant;
    use Relaqs;
    use ValidatingModelTrait;
    //use \RickTap\Qriteria\Traits\Searchable;

    //protected $dateFormat = 'Y-m-d H:i:s';
    protected $rules = null;

    protected $crudWith = [];

    protected $filterFields = [];

    public function hasTranslations()
    {
        return (bool) $this->translatable ?? false;
    }

    /**
     * Get validation rules of the related model
     * with prefix and camelize keys if needed
     *
     * @param $relation
     * @param bool $camel
     *
     * @return array
     */
    public static function getPrefixedRelationRules($relation, $camel = true)
    {
        return !method_exists(
            $related = (new static)->$relation()->getRelated(),
            'getRules'
        ) ? [] : array_combine(array_map(function ($key) use ($relation, $camel) {
            return $relation . '.*.' . ($camel ? camel_case($key) : $key);
        }, array_keys($rules = $related->getRules())), array_values($rules));
    }

    /**
     * @return array
     */
    public function getCrudWith()
    {
        return $this->crudWith;
    }

    public function getFilterFields()
    {
        return $this->filterFields;
    }
}