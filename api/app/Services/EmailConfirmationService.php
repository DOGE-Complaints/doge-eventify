<?php

namespace App\Services;

use App\Events\EmailConfirmed;
use Auth;
use App\User;
use App\EmailConfirmation;
use App\Notifications\ConfirmEmail;

class EmailConfirmationService
{
    const CONFIRM_SUCCESS = 'confirm.success';

    const CONFIRM_FAILED = 'confirm.failed';

    const USER_EXISTS = 'user.exists';

    const PASSWORD_REQUIRED = 'password.required';

    public function confirmEmail($email, $confirmationCode, $password, $signUpGeo)
    {
        if (User::whereEmail($email)->exists()) {
            return static::USER_EXISTS;
        }

        if (!$this->checkConfirmationCode($email, $confirmationCode)) {
            return static::CONFIRM_FAILED;
        }

        $confirmation = EmailConfirmation::where([
            'email' => $email,
            'confirmation_code' => $confirmationCode
        ])->first();

        if ($user = $confirmation->user) {
            /** @var User $user */
            // If user did create account with Social
            // login and added his email later or
            // if user wants to change his email

            if (!$user->password) {
                if (!$password) {
                    return static::PASSWORD_REQUIRED;
                }

                $user->password = $password;
            }

            $user->sign_up_geo = $signUpGeo;
            $user->email = $email;
            $user->save();
        } else {
            if (!$password) {
                return static::PASSWORD_REQUIRED;
            }

            // Create user if he doesn't exists
            /** @var User $user */
            $user = User::forceCreate([
                'email' => $email,
                'sign_up_geo' => $signUpGeo,
                'password' => $password,
                'activated' => true
            ]);
        }

        Auth::login($user);

        event(new EmailConfirmed($user, $confirmation->data));

        EmailConfirmation::whereEmail($email)->delete();

        return static::CONFIRM_SUCCESS;
    }

    /**
     * @param  string $email
     * @param  array  $data
     * @param  int    $userId
     *
     * @return EmailConfirmation
     */
    public function createConfirmation($email, $data, $userId)
    {
        /** @var EmailConfirmation $confirmation */
        $confirmation = EmailConfirmation::firstOrNew(['email' => $email, 'user_id' => $userId]);
        $confirmation->data = $data;
        $confirmation->save();

        if ($confirmation->expired) {
            $confirmation->regenerateConfirmationCode();
        }

        return $confirmation;
    }

    public function sendConfirmationMail($email, $data = null, $userId = null)
    {
        $this->createConfirmation($email, $data, $userId)->notify(new ConfirmEmail);
    }

    private function checkConfirmationCode($email, $confirmationCode)
    {
        $confirmation = EmailConfirmation::where([
            'email' => $email,
            'confirmation_code' => $confirmationCode
        ])->first();

        if ($confirmation === null) {
            return false;
        }

        return $confirmation->confirmation_code === $confirmationCode;
    }
}