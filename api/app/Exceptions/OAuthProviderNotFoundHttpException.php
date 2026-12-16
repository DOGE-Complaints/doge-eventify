<?php
namespace App\Exceptions;
use App\Errors\Error;
use App\Errors\NotFound;

class OAuthProviderNotFoundHttpException extends ApiException
{
    protected $statusCode = 404;
    protected $internalCode = Error::ProviderNotFound;
}
