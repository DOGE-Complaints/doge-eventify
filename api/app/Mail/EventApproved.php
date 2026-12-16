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

class EventApproved extends Mailable
{
    use Queueable, SerializesModels;

    public $event;
    public $eventTitle;
    public $eventLink;

    /**
     * Create a new message instance.
     * @param Event $event
     */
    public function __construct(Event $event)
    {
        $this->event = $event;
        $this->eventTitle = ll($event->title);
        $this->eventLink = Request::root() . '/events/' . $event->id;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $env = $this->hasTo(config('app.email')) ?
            '[' . env('API_ENV') . '] event_id: ' . $this->event->id . ' '
            : '';

        return $this
            ->view('emails.event_approved')
            ->subject($env . trans('email.events.approved.subject'));
    }
}
