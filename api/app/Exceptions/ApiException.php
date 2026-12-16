<?php

namespace App\Exceptions;

use Illuminate\Support\MessageBag;
use App\Contracts\Debug\MessageBagErrors;
use Symfony\Component\HttpKernel\Exception\HttpException;

class ApiException extends HttpException implements MessageBagErrors
{
    /**
     * HTTP status code
     *
     * @var string
     */
    protected $statusCode = null;

    /**
     * Internal error code
     *
     * @var string
     */
    protected $internalCode = "API_ERROR";

    /**
     * Error message
     *
     * @var string
     */
    protected $errorMessage = null;

    /**
     * MessageBag errors.
     *
     * @var \Illuminate\Support\MessageBag
     */
    protected $errors;

    /**
     * Create a new validation HTTP exception instance.
     *
     * @param \Illuminate\Support\MessageBag|array|\Exception $errors
     * @param int $statusCode
     * @param string $internalCode
     * @param \Exception $previous
     * @param array $headers
     */
    public function __construct(
        $errors = null,
        $statusCode = 400,
        $internalCode = null,
        $previous = null,
        $headers = []
    ) {
        if ($errors instanceof \Exception && is_null($previous)) {
            $previous = $errors;
            $errors = [];
        } elseif ($errors instanceof \Error) {
            $this->errorMessage = $errors->getMessage();
            $errors = [];
        } elseif (is_string($errors)) {
            $this->errorMessage = $errors;
            $errors = [];
        }

        if (is_null($errors)) {
            $this->errors = new MessageBag;
        } else {
            $this->errors = is_array($errors) ? new MessageBag($errors) : $errors;
        }

        $this->internalCode = $internalCode ?? $this->internalCode;
        $statusCode = $this->statusCode ?? $statusCode;
        $errorMessage = $this->errorMessage ?? (!is_null($previous) ? $previous->getMessage() : null);

        parent::__construct($statusCode, $errorMessage, $previous, $headers);
    }

    /**
     * Get the errors message bag.
     *
     * @return \Illuminate\Support\MessageBag
     */
    public function getErrors()
    {
        return $this->errors;
    }

    /**
     * Determine if message bag has any errors.
     *
     * @return bool
     */
    public function hasErrors()
    {
        return ! $this->errors->isEmpty();
    }

    /**
     * Get the internal error code
     *
     * @return null|string
     */
    public function getInternalCode()
    {
        return $this->internalCode;
    }
}
