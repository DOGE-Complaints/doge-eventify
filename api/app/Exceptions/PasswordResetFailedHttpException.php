<?php
namespace App\Exceptions;

use App\Errors\Error;

class PasswordResetFailedHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = Error::PasswordResetFailed;
}
