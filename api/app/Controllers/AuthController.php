<?php

namespace App\Controllers;

use App\Exceptions\ApiException;
use App\Http\Controllers\Controller;
use App\Requests\LoginRequest;
use App\Requests\SocialLoginRequest;

use App\Exceptions\OAuthProviderNotFoundHttpException;
use App\Exceptions\LoginFailedHttpException;

use App\Services\AuthService;
use Response;
use Config;

class AuthController extends Controller
{
    protected $authService;

    public function __construct(AuthService $authService)
    {
        $this->authService = $authService;
    }

    public function login(LoginRequest $request)
    {
        $credentials = $request->only(['email', 'password']);

        if (!$token = $this->authService->localAuth($credentials)) {
            throw new LoginFailedHttpException;
        }

        return Response::jwtoken($token);
    }

    public function oauthLogin(SocialLoginRequest $request)
    {
        $provider = $request->get('provider');
        $accessToken = $request->get('access_token');
        $signUpGeo = $request->get('signUpGeo');

        if (!Config::offsetExists("services.$provider")) {
            throw new OAuthProviderNotFoundHttpException;
        }

        try {
            $token = $this->authService->oauthLogin($provider, $accessToken, $signUpGeo);
        } catch (\Exception $exception) {
            throw new LoginFailedHttpException($exception);
        }

        return Response::jwtoken($token);
    }

    public function oauthLink($providerAlias)
    {
        $link = $this->authService->getOAuthLink($providerAlias);

        return response()->json([
            'link' => $link
        ]);
    }
}