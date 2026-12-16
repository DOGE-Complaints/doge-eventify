<?php
namespace App\Exceptions;

use App\Errors\Conflict;

class UserExistsHttpException extends ApiException
{
    protected $statusCode = 409;
    protected $internalCode = Conflict::User;
    protected $errorMessage = 'User with given email already exists, please choose different email';
}
