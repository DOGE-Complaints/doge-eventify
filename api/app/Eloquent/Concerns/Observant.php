<?php

namespace App\Eloquent\Concerns;

use App\Eloquent\Observers\ModelObserver;
use Illuminate\Database\Eloquent\Model;

/**
 * @mixin Model
 */
trait Observant
{
    protected static function bootObservant()
    {
        static::observe(ModelObserver::class);
    }
}