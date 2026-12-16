<?php
namespace App\Exceptions;

use App\Errors\Error;

class ConfirmationFailedHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = Error::EmailConfirmationFailed;
}
