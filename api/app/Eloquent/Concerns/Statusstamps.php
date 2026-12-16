<?php

namespace App\Eloquent\Concerns;
use App\Eloquent\BaseModel;
use App\Enums\ReviewStatusEnum;
use Carbon\Carbon;

/**
 * @mixin \App\Eloquent\BaseModel
 */
trait Statusstamps
{
    /**
     * Boot the userstamps trait for a model.
     *
     * @return void
     */
    public static function bootStatusstamps()
    {
        static::updating(function (BaseModel $model) {
            if ($model->getOriginal('status') != $model->getAttribute('status')) {
                $model->status_changed_at = (new Carbon)->toDateTimeString();
                $model->status_changed_by = auth()->id();
            }
        });
    }
}
