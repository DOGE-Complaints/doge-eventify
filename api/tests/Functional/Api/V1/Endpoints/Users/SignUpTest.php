<?php

namespace Tests\Functional\Api\V1\Endpoints;

use Tests\TestCase;
use App\EmailConfirmation;
use App\Notifications\ConfirmEmail;
use Illuminate\Support\Facades\Notification;

class SignUpControllerTest extends TestCase
{
    public function setUp()
    {
        parent::setUp();

        Notification::fake();
    }

    public function testSignUpSuccessfully()
    {
        $email = 'test@email.com';

        $this->postJson('api/users/signup', [
            'email' => $email,
        ])->assertStatus(201);

        Notification::assertSentTo(
            EmailConfirmation::whereEmail($email)->first(),
            ConfirmEmail::class
        );
    }

    public function testSignUpReturnsValidationError()
    {
        $this->post('api/users/signup', [
            'email' => 'not valid email'
        ])->assertJson(['errors' => []])->assertStatus(422);
    }
}
