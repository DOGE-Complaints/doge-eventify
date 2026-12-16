<?php

namespace App\Exceptions;

use App\Contracts\Debug\MessageBagErrors;
use App\Errors\Error;
use Exception;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Session\TokenMismatchException;
use Illuminate\Validation\ValidationException;
use ReflectionFunction;
use Symfony\Component\Console\Formatter\OutputFormatterStyle;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Tymon\JWTAuth\Exceptions\TokenExpiredException;
use Tymon\JWTAuth\Exceptions\TokenInvalidException;

class Handler extends ExceptionHandler
{
    /**
     * A list of the exception types that should not be reported.
     *
     * @var array
     */
    protected $dontReport = [
        AuthenticationException::class,
        AuthorizationException::class,
        HttpException::class,
        ModelNotFoundException::class,
        TokenMismatchException::class,
        ValidationException::class,
    ];

    /**
     * Array of error message replacements.
     *
     * @var array
     */
    protected $replacements = [];


    /**
     * Render an exception to the console.
     *
     * @param  \Symfony\Component\Console\Output\OutputInterface  $output
     * @param  \Exception  $exception
     * @return void
     */
    public function renderForConsole($output, Exception $exception)
    {
        $output->getFormatter()->setStyle('error', new OutputFormatterStyle('black', 'red'));

        parent::renderForConsole($output, $exception);
    }

    /**
     * Convert an authentication exception into an unauthenticated response.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Illuminate\Auth\AuthenticationException  $exception
     * @return \Illuminate\Http\Response
     */
    protected function unauthenticated($request, AuthenticationException $exception)
    {
        return response()->json(['error' => 'Unauthenticated.'], 401);
    }

    /**
     * Report or log an exception.
     *
     * @param  \Exception  $exception
     * @return mixed
     *
     * @throws \Exception
     */
    public function report(Exception $exception)
    {
        if (app()->bound('sentry') && $this->shouldReport($exception)) {
            $this->replacements[':sentry_code'] = app('sentry')->captureException($exception);
        }

        parent::report($exception);
    }

    /**
     * Prepare a response for the given exception.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Exception $exception
     * @return \Illuminate\Http\JsonResponse|\Symfony\Component\HttpFoundation\Response
     */
    public function render($request, Exception $exception)
    {
        try {
            $exception = $this->prepareException($exception);

            $this->prepareReplacements($exception);

            $response = $this->prepareResponseArray($this->newResponseArray());
            $response = $this->recursivelyRemoveEmptyReplacements($response);

            return new JsonResponse($response, $this->getStatusCode($exception), $this->getHeaders($exception));
        } catch (Exception $e) {
            // If our handler couldn't handle an exception
            // it's really bad and we need to know
            // what is going on here.
            return parent::render($request, $e);
        }
    }

    /**
     * Get the status code from the exception.
     *
     * @param \Exception $exception
     *
     * @return int
     */
    protected function getStatusCode(Exception $exception)
    {
        return $exception instanceof HttpExceptionInterface ? $exception->getStatusCode() : 500;
    }

    /**
     * Get the headers from the exception.
     *
     * @param \Exception $exception
     *
     * @return array
     */
    protected function getHeaders(Exception $exception)
    {
        return $exception instanceof HttpExceptionInterface ? $exception->getHeaders() : [];
    }

    /**
     * Prepare the replacements array by gathering the keys and values.
     *
     * @param \Exception $exception
     */
    protected function prepareReplacements(Exception $exception)
    {
        $statusCode = $this->getStatusCode($exception);

        if (!$message = $exception->getMessage()) {
            $message = sprintf('%d %s', $statusCode, Response::$statusTexts[$statusCode]);
        }

        $this->replacements[':message'] = $message;
        $this->replacements[':status_code'] = $statusCode;

        if ($exception instanceof MessageBagErrors && $exception->hasErrors()) {
            $this->replacements[':errors'] = $exception->getErrors();
        }

        if ($code = $exception->getCode()) {
            $this->replacements[':code'] = $code;
        }

        if ($this->runningInDebugMode()) {
            $this->replacements[':debug'] = [
                'message' => null,
                'line' => $exception->getLine(),
                'file' => $exception->getFile(),
                'class' => get_class($exception),
                'trace' => explode("\n", $exception->getTraceAsString()),
            ];
        }

        $this->replaceInternalCode($exception);

        if ($this->runningInDebugMode()) {
            $this->replaceDebugMessage($exception);
        }
    }

    protected function replaceInternalCode(Exception $exception)
    {
        if (method_exists($exception, 'getInternalCode')) {
            $this->replacements[':internal_code'] = $exception->getInternalCode();
        } elseif ($exception instanceof NotFoundHttpException) {
            $this->replacements[':internal_code'] = 'ROUTE_NOT_FOUND';
        } elseif ($exception instanceof ValidationHttpException) {
            $this->replacements[':internal_code'] = Error::ValidationFailed;
        } elseif ($exception->getPrevious() instanceof TokenExpiredException) {
            $this->replacements[':internal_code'] = Error::TokenExpired;
        } elseif ($exception->getPrevious() instanceof TokenInvalidException) {
            $this->replacements[':internal_code'] = Error::TokenInvalid;
        }
    }

    protected function replaceDebugMessage(Exception $exception)
    {
        if (method_exists($exception, 'getDebugMessage')) {
            $this->replacements[':debug']['message'] = $exception->getDebugMessage();
        }
    }

    /**
     * Prepare exception for rendering.
     *
     * @param  \Exception  $exception
     * @return \Exception
     */
    protected function prepareException(Exception $exception)
    {
        if ($exception instanceof ModelNotFoundException) {
            $exception = new ItemNotFoundHttpException($exception);
        } elseif ($exception instanceof AuthorizationException) {
            $exception = new HttpException(403, $exception->getMessage());
        } elseif ($exception instanceof QueryException) {
            $exception = new SqlException($exception);
        } elseif ($exception instanceof ValidationException) {
            $exception = new ApiValidationException($exception->errors());
        }

        return $exception;
    }

    /**
     * @param array $response
     *
     * @return array
     */
    protected function prepareResponseArray(array $response)
    {
        array_walk_recursive($response, function (&$value) {
            if (starts_with($value, ':') && isset($this->replacements[$value])) {
                $value = $this->replacements[$value];
            }
        });

        return $response;
    }

    /**
     * Recursively remove any empty replacement values in the response array.
     *
     * @param array $input
     *
     * @return array
     */
    protected function recursivelyRemoveEmptyReplacements(array $input)
    {
        foreach ($input as &$value) {
            if (is_array($value)) {
                $value = $this->recursivelyRemoveEmptyReplacements($value);
            }
        }

        return array_filter($input, function ($value) {
            if (is_null($value)) {
                return false;
            }

            if (is_string($value)) {
                if (!strlen($value)) {
                    return false;
                }

                return !starts_with($value, ':');
            }

            return true;
        });
    }

    /**
     * Create a new response array with replacement values.
     *
     * @return array
     */
    protected function newResponseArray()
    {
        return config('api.errorFormat');
    }

    /**
     * Determines if we are running in debug mode.
     *
     * @return bool
     */
    protected function runningInDebugMode()
    {
        return config('app.debug');
    }
}
