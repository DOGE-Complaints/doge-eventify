<?php

namespace App\Mail;

use App\Enums\SchedulingTypeEnum;
use App\Event;
use App\EventInstance;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;
use App;

class FollowerEventApproved extends Mailable
{
    use Queueable, SerializesModels;

    public $event;
    public $eventTitle;
    public $eventInstances = [];

    /**
     * Create a new message instance.
     * @param Event $event
     */
    public function __construct(Event $event)
    {
        $this->event = $event;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $env = $this->hasTo(config('app.email')) ? '[' . env('API_ENV') . '] ' : '';

        return $this
            ->view('emails.follower_event_approved')
            ->subject($env . trans('email.events.approved.subject'));
    }
}
