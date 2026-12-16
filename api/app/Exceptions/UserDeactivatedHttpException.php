<?php
namespace App\Exceptions;

class UserDeactivatedHttpException extends ApiException
{
    protected $statusCode = 403;
    protected $internalCode = 'USER_DEACTIVATED';
}
