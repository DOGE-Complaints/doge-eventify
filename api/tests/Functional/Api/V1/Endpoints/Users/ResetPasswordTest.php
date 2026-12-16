<?php

namespace Tests\Functional\Api\V1\Endpoints;

use Config;
use Password;
use App\User;
use Tests\TestCase;
use App\Errors\Error;

class ResetPasswordControllerTest extends TestCase
{
    protected $user;
    protected $token;

    public function setUp()
    {
        parent::setUp();

        $this->user = factory(User::class)->create();

        /** @var \Illuminate\Auth\Passwords\DatabaseTokenRepository $passwordRepo */
        $passwordRepo = Password::getRepository();
        $this->token = $passwordRepo->create($this->user);

    }

    public function testResetSuccessfully()
    {
        $this->postJson('api/users/resetPassword', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'mynewpass1'
        ])->assertStatus(200);
    }

    public function testResetSuccessfullyWithTokenRelease()
    {
        Config::set('user.reset_password.release_token', true);

        $this->post('api/users/resetPassword', [
            'email' => $this->user->email,
            'token' => $this->token,
            'password' => 'mynewpass',
        ])->assertHeader('Authorization')->assertStatus(200);
    }

    public function testResetReturnsProcessError()
    {
        $this->post('api/users/resetPassword', [
            'email' => $this->user->email,
            'token' => 'this_code_is_invalid',
            'password' => 'mynewpass'
        ])->assertJson([
            'code' => Error::PasswordResetFailed
        ])->assertStatus(422);
    }

    public function testResetReturnsValidationError()
    {
        $this->post('api/users/resetPassword', [
            'token' => $this->token
        ])->assertJson([
            'code' => Error::ValidationFailed
        ])->assertStatus(422);
    }

    public function testResetWithWeakPasswordError()
    {
        $this->post('api/users/resetPassword', [
            'token' => $this->token,
            'password' => '123',
        ])->assertJson([
            'code' => Error::ValidationFailed,
            'errors' => ['password' => ['FIELD_PASSWORD']]
        ])->assertStatus(422);
    }
}
