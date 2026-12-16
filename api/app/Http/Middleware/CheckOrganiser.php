<?php

namespace App\Http\Middleware;

use Closure;
use Auth;
use Api;

use App\Organiser;
use App\Errors\Error;
use App\Exceptions\ApiException;
use App\Exceptions\UserNotFoundHttpException;

use Illuminate\Database\Eloquent\ModelNotFoundException;
use App\Exceptions\FieldsRequiredHttpException;

class CheckOrganiser
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @return mixed
     */
    public function handle($request, Closure $next)
    {
        // Get Organiser id from X-Organiser-Id header or from route param
        if (!$organiserId = Api::getOrganiserIdFromRequest()) {
            throw new FieldsRequiredHttpException('X-Organiser-Id');
        }

        // This middleware should be only applied to authorized endpoints
        if (!$user = Auth::user()) {
            throw new UserNotFoundHttpException;
        }

        // Check organiser existence
        if (!Organiser::find($organiserId)) {
            throw (new ModelNotFoundException)->setModel(Organiser::class, $organiserId);
        }

        // Make sure that user either is admin or belongs to this organiser
        if (!$user->hasRole('admin') && !$user->organisers()->find($organiserId)) {
            throw new ApiException(
                ['X-Organiser-Id' => 'User is not part of that Organiser'],
                403,
                Error::UserNotInOrganiser
            );
        }

        return $next($request);
    }
}
