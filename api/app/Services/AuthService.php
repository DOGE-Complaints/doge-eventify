<?php

namespace App\Services;

use Config;
use Illuminate\Foundation\Testing\HttpException;
use JWTAuth;
use Socialite;

use App\OAuthIdentity;
use App\User;

use Tymon\JWTAuth\Exceptions\JWTException;

class AuthService
{
    public function localAuth($credentials)
    {
        try {
            return JWTAuth::attempt($credentials);
        } catch (JWTException $e) {
            throw new HttpException(500);
        }
    }

    public function oauthLogin($providerAlias, $oauthToken, $signUpGeo)
    {
        $provider = $this->getProvider($providerAlias);

        /** @var \Laravel\Socialite\Two\User $oauthUser */
        $oauthUser = $provider->userFromToken($oauthToken);

        $oauthIdentity = OAuthIdentity::firstOrNew([
            'provider' => $providerAlias,
            'provider_user_id' => $oauthUser->id
        ]);

        /** @var User $user */
        $user = $oauthIdentity->user;

        if (!$user && $oauthUser->email) {
            $user = User::whereEmail($oauthUser->email)->first();
        }

        if (!$user) {
            $user = new User;
            $user->activated = true;
        }

        if (!$user->email && $oauthUser->email) {
            $user->email = $oauthUser->email;
        }

        $user->sign_up_geo = $signUpGeo;

        $user->save();

        $oauthIdentity->fill([
            'token' => $oauthUser->token,
            'user_id' => $user->id
        ])->save();

        return JWTAuth::fromUser($user);
    }

    public function getOAuthLink($providerName)
    {
        $provider = $this->getProvider($providerName);

        return $provider->redirect()->getTargetUrl();
    }

    /**
     * @param string $providerAlias
     * @return \Laravel\Socialite\Two\AbstractProvider
     */
    private function getProvider($providerAlias)
    {
        return Socialite::driver($providerAlias)->stateless();
    }
}