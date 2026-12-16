<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use App\Mail\EmailConfirmation as EmailConfirmationMail;
use Illuminate\Mail\Mailable;

class ConfirmEmail extends Notification
{
    use Queueable;

    /**
     * Get the notification's delivery channels.
     *
     * @param  \App\EmailConfirmation  $confirmation
     * @return array
     */
    public function via()
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     *
     * @param  \App\EmailConfirmation  $confirmation
     * @return Mailable
     */
    public function toMail($confirmation)
    {
        return (new EmailConfirmationMail($confirmation->confirmation_code, $confirmation->email))
            ->to($confirmation->email);
    }
}
