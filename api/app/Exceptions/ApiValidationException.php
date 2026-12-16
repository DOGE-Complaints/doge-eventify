<?php

namespace App\Exceptions;

use Illuminate\Database\Eloquent\Model;
use App\Errors\Error;

class ApiValidationException extends ApiException
{
    protected $internalCode = Error::ValidationFailed;

    /**
     * Create a new exception instance.
     *
     * @param array|\Exception|\Illuminate\Support\MessageBag|null $errors
     * @param \Exception|null $previous
     * @param string|null $message
     * @internal param Model $model
     */
    public function __construct($errors, \Exception $previous = null, $message = null)
    {
        $this->errorMessage = $message;

        parent::__construct($errors, 422, $this->internalCode, $previous);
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
