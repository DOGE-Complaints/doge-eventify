<?php
namespace App\Exceptions;

use App\Errors\Error;
use App\Errors\NotFound;

class ItemNotFoundHttpException extends ApiException
{
    protected $statusCode = 404;
    protected $internalCode = Error::ItemNotFound;
}
