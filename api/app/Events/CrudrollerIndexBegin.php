<?php

namespace App\Events;

use Illuminate\Database\Eloquent\Model;

class CrudrollerIndexBegin
{
    public $model;

    /**
     * Create a new event instance.
     *
     * @param  Model $model
     */
    public function __construct(Model &$model)
    {
        $this->model = &$model;
    }
}