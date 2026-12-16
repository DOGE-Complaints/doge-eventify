<?php

namespace App\Notifications;

use App\Event;
use App\Organiser;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;
use Illuminate\Mail\Mailable;
use App\Mail\FollowerMail as FollowerMailMail;
use Illuminate\Support\Collection;

class FollowerMail extends Notification
{
    use Queueable;

    /**
     * @var Event
     */
    protected $events;
    protected $organiser;
    protected $text;
    protected $eventInstances;

    /**
     * Create a new message instance.
     * @param Organiser $organiser
     * @param array|Collection $events
     * @param string $text
     */
    public function __construct(Organiser $organiser, $events, $text = '')
    {
        $this->events = $events;
        $this->organiser = $organiser;
        $this->text = $text;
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
        return (new FollowerMailMail($this->organiser, $this->text, $this->events))
            ->to($user->email);
    }
}
