<?php
namespace App\Exceptions;

use App\Errors\Error;

class InvalidPasswordHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = Error::ValidationFailed;
    protected $errors = ['password' => 'FIELD_PASSWORD'];
}
