<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use App\Mail\PasswordChanged as PasswordChangedMail;

class PasswordChanged extends Notification
{
    use Queueable;

    /**
     * Get the notification's delivery channels.
     *
     * @param  \App\User  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     *
     * @param  \App\User  $notifiable
     * @return PasswordChangedMail
     */
    public function toMail($notifiable)
    {
        return (new PasswordChangedMail)
            ->to($notifiable->email);
    }
}
