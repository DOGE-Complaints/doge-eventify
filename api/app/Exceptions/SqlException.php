<?php

namespace App\Exceptions;

use App\Errors\Error;
use Illuminate\Database\QueryException;

class SqlException extends ApiException
{
    protected $internalCode = Error::SqlError;
    protected $statusCode = 422;
    protected $debugMessage;

    /**
     * Create a new validation HTTP exception instance.
     *
     * @param QueryException $exception
     */
    public function __construct(QueryException $exception)
    {
        $this->debugMessage = $exception->getMessage();
        $this->errorMessage = 'Database error, please contact support';

        parent::__construct($exception);
    }

    public function getDebugMessage()
    {
        return $this->debugMessage;
    }
}
