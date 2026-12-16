<?php
namespace App\Exceptions;

use App\Errors\Error;

class InvalidTokenHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = Error::TokenInvalid;
}
