<?php

namespace App\Eloquent\Observers;

use App\Eloquent\BaseModel as Model;
use App;
use Log;

class ModelObserver
{
    public function creating(Model $model)
    {
        Log::info('Creating ' . get_class($model));
    }

    public function created(Model $model)
    {
        Log::info('Created ' . get_class($model));
        Log::info('Data ' . $model->toJson());
    }

    public function saving(Model $model)
    {
        Log::info('Saving ' . get_class($model));
        Log::info('Model data before: ' . $model->toJson());
    }

    public function saved(Model $model)
    {
        Log::info('Saved ' . get_class($model));
        Log::info('Model data after: ' . $model->toJson());
    }
}