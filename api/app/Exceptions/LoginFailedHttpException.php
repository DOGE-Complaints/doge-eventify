<?php
namespace App\Exceptions;
use App\Errors\Error;
use App\Errors\NotFound;

class LoginFailedHttpException extends ApiException
{
    protected $statusCode = 401;
    protected $internalCode = Error::LoginFailed;
}
