<?php

namespace App\Eloquent\Observers;

use App\Mail\TableData;
use App\User;

use App\Notifications\UserActivated;
use App\Notifications\UserDeactivated;
use App\Notifications\UserCreated;
use App\Notifications\PasswordChanged;
use App\Exceptions\UserExistsHttpException;
use Mail;
use Request;

class UserObserver
{
    /**
     * Listen to the User creating event.
     *
     * @param  User  $user
     */
    public function creating(User $user)
    {
        if ($user->email) {
            if (User::whereEmail($user->email)->exists()) {
                throw new UserExistsHttpException;
            }

            $user->sign_up_ip = Request::ip();
        }

        $user->interface_language = \App::getLocale();
    }

    /**
     * Run handles after User is created
     * @param User $user
     */
    public function created(User $user)
    {
        $user->notify(new UserCreated);

        Mail::to(config('app.email'))->send(new TableData('New user', $user->toArray()));
    }

    /**
     * Listen to the User saving event.
     * Note: not "saved", because it will send
     * reset_password email in case of signUp
     *
     * @param  User  $user
     */
    public function saving(User $user)
    {
        if ($user->exists) {
            if ($user->isDirty('password')) {
                $user->notify(new PasswordChanged);
            }
        }

        /*if ($user->isDirty('activated')) {
            $user->notify($user->activated ? new UserActivated() : new UserDeactivated());
        }*/
    }
}