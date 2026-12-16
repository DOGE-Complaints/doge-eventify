<?php
namespace App\Exceptions;

class NotEnoughTicketsHttpException extends ApiException
{
    protected $statusCode = 422;
    protected $internalCode = 'NOT_ENOUGH_FREE_SPOTS';

    public function __construct($freeSpots)
    {
        parent::__construct(['freeSpots' => $freeSpots]);
    }
}
