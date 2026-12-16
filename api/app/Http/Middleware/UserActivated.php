<?php

namespace App\Http\Middleware;

use Closure;
use Auth;
use App\Exceptions\UserDeactivatedHttpException;

class UserActivated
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
        $response = $next($request);

        if (($user = Auth::user()) && !$user->activated) {
            throw new UserDeactivatedHttpException;
        }

        return $response;
    }
}
