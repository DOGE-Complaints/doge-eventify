<?php

namespace App\Eloquent\Concerns;

use App\Eloquent\BaseModel;
use App\Enums\ReviewStatusEnum;
use Carbon\Carbon;

/**
 * @mixin \App\Eloquent\BaseModel
 */
trait Publishstamps
{
    /**
     * Boot the userstamps trait for a model.
     *
     * @return void
     */
    public static function bootPublishstamps()
    {
        static::updating(function (BaseModel $model) {
            if ($model->getOriginal('published') != $model->getAttribute('published')) {
                $model->published_at = (new Carbon)->toDateTimeString();
                $model->published_by = auth()->id();
            }
        });
    }
}
