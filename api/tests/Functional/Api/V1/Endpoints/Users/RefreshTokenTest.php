<?php

namespace Tests\Functional\Api\V1\Endpoints;

use Auth;
use JWTAuth;
use App\User;
use Tests\TestCase;

class RefreshTokenTest extends TestCase
{
    public function setUp()
    {
        parent::setUp();

        $activatedUser = new User();
        $activatedUser->email = 'activated@email.com';
        $activatedUser->password = '123456';
        $activatedUser->activate();
        Auth::login($activatedUser);
    }

    public function testRefreshSuccessfully()
    {
        $this
            ->get('api/users/me/refresh', [
                'Authorization' => 'Bearer ' . JWTAuth::fromUser(Auth::user())
            ])
            ->assertHeader('Authorization')
            ->assertStatus(201);
    }
}
