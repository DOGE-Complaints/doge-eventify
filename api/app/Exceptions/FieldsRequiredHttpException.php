<?php
namespace App\Exceptions;

use App\Errors\Error;
use App\Errors\Validation;

class FieldsRequiredHttpException extends ApiException
{
    protected $internalCode = Error::ValidationFailed;
    protected $statusCode = 422;

    /**
     * Create a new validation HTTP exception instance.
     *
     * @param array  $fields
     */
    public function __construct($fields = [])
    {
        parent::__construct(array_fill_keys((array) $fields, [Validation::Required]));
    }
}
