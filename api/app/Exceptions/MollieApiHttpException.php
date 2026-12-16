<?php
namespace App\Exceptions;
use App\Errors\Error;


class MollieApiHttpException extends ApiException
{

    public function __construct( \Mollie_API_Exception $exception, Exception $previous = null, array $headers = [] ) {
        $this->errors = $exception->getMessage();
        $this->statusCode = $exception->getCode();

        switch ($this->statusCode) {
            case 400:
            case 401:
            case 403:
            case 404:
            case 405:
            case 415:
            case 422:
            case 500:
            case 502:
            case 503:
            case 504:
                $this->internalCode = Error::BadPaymentRequest;
                break;
            case 429:
                $this->internalCode = Error::TooManyRequests;
                break;
            default:
                {
                    $this->statusCode = 500;
                    $this->internalCode = Error::BadPaymentRequest;
                }
        }

        parent::__construct($this->errors, $this->statusCode, $this->internalCode, $previous, $headers);
    }

}
