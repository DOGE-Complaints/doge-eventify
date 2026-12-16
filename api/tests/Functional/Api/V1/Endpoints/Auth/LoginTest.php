<?php

namespace Tests\Functional\Api\V1\Endpoints;

use App\User;
use Tests\TestCase;
use App\Errors\Error;

class LoginControllerTest extends TestCase
{
    public function setUp()
    {
        parent::setUp();

        $activatedUser = new User();
        $activatedUser->email = 'activated@email.com';
        $activatedUser->password = '123456';
        $activatedUser->activate();

        $disabledUser = new User();
        $disabledUser->password = '123456';
        $disabledUser->email = 'disabled@email.com';
        $disabledUser->save();
    }

    public function testLoginSuccessfully()
    {
        $this
            ->post('api/auth/local', [
                'email' => 'activated@email.com',
                'password' => '123456'
            ])
            ->assertHeader('Authorization')
            ->assertStatus(200);
    }

    public function testLoginWithDisabledUser()
    {
        $this->post('api/auth/local', [
            'email' => 'disabled@email.com',
            'password' => '123456'
        ])->assertStatus(403);
    }

    public function testLoginWithWrongCredentialsError()
    {
        $this->post('api/auth/local', [
            'email' => 'unknown@email.com',
            'password' => '123456'
        ])->assertStatus(401);
    }

    public function testLoginWithReturnsValidationError()
    {
        $this->post('api/auth/local', [
            'email' => 'test@email.com'
        ])->assertJson([
            'code' => Error::ValidationFailed,
            'errors' => []
        ])->assertStatus(422);
    }
}
