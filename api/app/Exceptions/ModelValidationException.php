<?php

namespace App\Exceptions;

use Illuminate\Database\Eloquent\Model;
use App\Errors\Error;

class ModelValidationException extends ApiException
{
    /**
     * The model.
     *
     * @var \Illuminate\Database\Eloquent\Model
     */
    protected $model;

    protected $internalCode = Error::ValidationFailed;

    /**
     * Create a new exception instance.
     *
     * @param Model $model
     */
    public function __construct(Model $model)
    {
        $this->model = $model;
        $this->errorMessage = sprintf('Validation of the %s failed.', class_basename($model));

        parent::__construct($model->getErrors(), 422);
    }

    /**
     * Get the model.
     *
     * @return \Illuminate\Database\Eloquent\Model
     */
    public function getModel()
    {
        return $this->model;
    }

    /**
     * Set the model.
     *
     * @param  \Illuminate\Database\Eloquent\Model $model
     * @return void
     */
    public function setModel($model)
    {
        $this->model = $model;
    }
}
