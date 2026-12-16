<?php

namespace Tests\Functional\Api\V1\Endpoints;

use App\User;
use Tests\TestCase;
use App\Errors\Error;

class ForgotPasswordTest extends TestCase
{
    public function setUp()
    {
        parent::setUp();

        User::forceCreate([
            'email' => 'test@email.com',
            'password' => '123456',
            'activated' => true
        ]);
    }

    public function testForgotPasswordRecoverySuccessfully()
    {
        $this->postJson('api/users/forgotPassword', [
            'email' => 'test@email.com'
        ])->assertStatus(201);
    }

    public function testForgotPasswordRecoveryReturnsUserNotFoundError()
    {
        $this->postJson('api/users/forgotPassword', [
            'email' => 'unknown@email.com'
        ])->assertJson([
            'code' => Error::UserNotFound
        ])->assertStatus(404);
    }

    public function testForgotPasswordRecoveryReturnsValidationErrors()
    {
        $this->postJson('api/users/forgotPassword', [
            'email' => 'not@an@email@'
        ])->assertJson([
            'code' => Error::ValidationFailed
        ])->assertStatus(422);
    }
}
