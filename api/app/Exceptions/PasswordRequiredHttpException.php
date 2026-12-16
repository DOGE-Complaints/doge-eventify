<?php
namespace App\Exceptions;

class PasswordRequiredHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = 'PASSWORD_REQUIRED';
    protected $errorMessage = 'Password field is required';
}
