<?php

namespace App\Eloquent\Listeners;

use App\Eloquent\Concerns\Organising;
use Illuminate\Database\Eloquent\Model;
use Api;

class OrganisingListener
{
    /**
     * When the model is being created.
     *
     * @param Model $model
     * @return void
     */
    public static function handle(Model $model)
    {
        /** @var Organising $model */
        if ($model->isOrganised() && !$model->organiser_id && $organiserId = Api::getOrganiserIdFromRequest()) {
            $model->organiser_id = $organiserId;
        }
    }
}