<?php
namespace App\Exceptions;

use App\Errors\Error;
use App\Errors\Validation;

class ConflictHttpException extends ApiException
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
        if (!is_array($fields)) {
            $fields = [$fields];
        }

        parent::__construct(array_fill_keys($fields, [Validation::Required]));
    }
}
