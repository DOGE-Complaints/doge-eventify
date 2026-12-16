<?php

namespace App\Eloquent\Observers;

use App\Eloquent\BaseModel as Model;
use Event;

class ValidatingModelObserver
{
    /**
     * Register the validation event for creating the model.
     *
     * @param Model $model
     */
    public function creating(Model $model)
    {
        if ($model->getRuleset('creating')) {
            $this->performValidation($model, 'creating');
        }
    }

    /**
     * Register the validation event for updating the model.
     *
     * @param Model $model
     */
    public function updating(Model $model)
    {
        if ($model->getRuleset('updating')) {
             $this->performValidation($model, 'updating');
        }
    }

    /**
     * Register the validation event for saving the model. Saving validation
     * should only occur if creating and updating validation does not.
     *
     * @param Model $model
     */
    public function saving(Model $model)
    {
        if (!$model->getRuleset('creating') && !$model->getRuleset('updating')) {
            $this->performValidation($model, 'saving');
        }
    }

    /**
     * Register the validation event for deleting the model.
     *
     * @param Model $model
     *
     * @return bool
     */
    public function deleting(Model $model)
    {
//        if ($model->getRuleset('deleting', false)) {
//            return $this->performValidation($model, 'deleting');
//        }
    }

    /**
     * Register the validation event for restoring the model.
     *
     * @param Model $model
     */
    public function restoring(Model $model)
    {
        if ($model->getRuleset('restoring')) {
            $this->performValidation($model, 'restoring');
        }
    }

    /**
     * Perform validation with the specified ruleset.
     *
     * @param Model $model
     * @param string                             $event
     *
     * @return bool
     */
    protected function performValidation(Model $model, $event)
    {
        // If the model has validating enabled, perform it.
        if ($model->getValidating()) {
            // Fire the namespaced validating event and prevent validation
            // if it returns a value.
            if ($this->fireValidatingEvent($model, $event) !== null) {
                return true;
            }

            // Fire the validating failed event.
            if (!$model->isValidOrFail()) {
                $this->fireValidatedEvent($model, 'failed');

                return false;
            }

            // Fire the validating.passed event.
            $this->fireValidatedEvent($model, 'passed');

        // Fire the validating.skipped event.
        } else {
            $this->fireValidatedEvent($model, 'skipped');
        }

        return true;
    }

    /**
     * Fire the namespaced validating event.
     *
     * @param  Model $model
     * @param  string $event
     * @return mixed
     */
    protected function fireValidatingEvent(Model $model, $event)
    {
        return Event::until("eloquent.validating: ".get_class($model), [$model, $event]);
    }

    /**
     * Fire the namespaced post-validation event.
     *
     * @param  Model $model
     * @param  string $status
     * @return void
     */
    protected function fireValidatedEvent(Model $model, $status)
    {
        Event::fire("eloquent.validated: ".get_class($model), [$model, $status]);
    }
}
