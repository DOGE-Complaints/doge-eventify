<?php

namespace Tests\Functional\Api\V1\Endpoints;

use App\User;
use Tests\TestCase;
use App\Errors\Error;
use App\EmailConfirmation;
use App\Notifications\UserCreated;
use Illuminate\Support\Facades\Notification;

class EmailConfirmationTest extends TestCase
{
    protected $confirmation;
    protected $email;

    public function setUp()
    {
        parent::setUp();

        Notification::fake();

        $this->email = 'test@mail.com';
        $this->confirmation = EmailConfirmation::create(['email' => $this->email]);
    }

    public function testEmailConfirmationSuccessfully()
    {
        $response = $this->post('api/users/confirmation', [
            'email' => $this->email,
            'confirmationCode' => $this->confirmation->confirmation_code,
            'password' => 'pa$$w0RD'
        ])->assertStatus(200);

        $response->assertHeader('Authorization');

        $user = User::whereEmail($this->email)->first();
        $this->assertNotNull($user);
        $this->assertTrue($user->activated);

        Notification::assertSentTo($user, UserCreated::class);
    }

    public function testDoubleEmailConfirmationSuccessfully()
    {
        $user = User::create(['activated' => true]);
        $userConfirmation = EmailConfirmation::create([
            'email' => $this->email,
            'user_id' => $user->id
        ]);

        $this->assertTrue($userConfirmation->confirmation_code !== $this->confirmation->confirmation_code);

        $response = $this->post('api/users/confirmation', [
            'email' => $this->email,
            'confirmationCode' => $this->confirmation->confirmation_code,
            'password' => 'pa$$w0RD'
        ])->assertStatus(200);

        $response->assertHeader('Authorization');

        $userExists = User::whereEmail($this->email)->exists();
        $confirmationExists = EmailConfirmation::whereEmail($this->email)->exists();

        $this->assertTrue($userExists);
        $this->assertFalse($confirmationExists);
    }

    public function testEmailConfirmationFailed()
    {
        // Wrong conformation code
        $this->post('api/users/confirmation', [
            'email' => $this->email,
            'confirmationCode' => '0000',
            'password' => 'pa$$w0RD'
        ])->assertJson([
            'code' => Error::EmailConfirmationFailed
        ])->assertStatus(422);
    }

    public function testEmailNotFoundError()
    {
        $this->post('api/users/confirmation', [
            'email' => 'wrong@email.com',
            'confirmationCode' => '0000',
            'password' => 'pa$$w0RD'
        ])->assertJson([
            'code' => Error::EmailConfirmationFailed
        ])->assertStatus(422);
    }

    public function testNoPasswordError()
    {
        $this->post('api/users/confirmation', [
            'email' => $this->email,
            'confirmationCode' => $this->confirmation->code
        ])->assertJson([
            'code' => Error::ValidationFailed
        ])->assertStatus(422);
    }
}
