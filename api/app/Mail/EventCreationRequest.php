<?php

namespace App\Mail;

use App\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class EventCreationRequest extends Mailable
{
    use Queueable, SerializesModels;

    public $userId;
    public $userEmail;
    public $eventId;
    public $organiserId;

    /**
     * Create a new message instance.
     * @param User $user
     * @param null $eventId
     * @param null $organiserId
     * @internal param string $email
     */
    public function __construct(User $user, $eventId = null, $organiserId = null)
    {
        $this->userId = $user->id;
        $this->userEmail = $user->email;
        $this->eventId = $eventId;
        $this->organiserId = $organiserId;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this
            ->view('emails.event_creation_request')
            ->subject('User has requested event creation');
    }
}
