<?php

namespace App\Contracts\Auth;

interface CanConfirmEmail
{
    /**
     * Get the e-mail address where password reset links are sent.
     *
     * @return string
     */
    public function getEmailForConfirmation();

    /**
     * Send the password reset notification.
     *
     * @param  string  $confirmationCode
     * @return void
     */
    public function sendConfirmationNotification($confirmationCode);
}
