<?php

namespace App\Notifications;

use App\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Mail\Mailable;
use App\Mail\FollowerEventApproved as FollowerEventApprovedMail;

class FollowerEventApproved extends Notification
{
    use Queueable;

    /**
     * @var Event
     */
    protected $event;

    /**
     * FollowerEventApproved constructor.
     * @param Event $event
     */
    public function __construct(Event $event)
    {
        $this->event = $event;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array
     */
    public function via()
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     *
     * @param  \App\User  $user
     * @return Mailable
     */
    public function toMail($user)
    {
        return (new FollowerEventApprovedMail($this->event))
            ->to($user->email);
    }
}
