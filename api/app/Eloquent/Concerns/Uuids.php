<?php

namespace App\Eloquent\Concerns;

use Illuminate\Database\Eloquent\Model;
use Webpatser\Uuid\Uuid;

/**
 * @mixin Model
 */
trait Uuids
{
    /**
     * Indicates if the IDs are auto-incrementing.
     *
     * @var bool
     */
    // Don't forget to set this
    // public $incrementing = false;

    /**
     * Boot function from laravel.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function (Model $model) {
            $model->{$model->getKeyName()} = Uuid::generate()->string;
        });
    }
}