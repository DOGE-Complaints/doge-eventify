<?php

namespace App\Mail;

use App\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;

class EventReview extends Mailable
{
    use Queueable, SerializesModels;

    public $event;
    /**
     * @var bool
     */
    private $withdraw;

    /**
     * Create a new message instance.
     * @param Event $event
     * @param bool $withdraw
     */
    public function __construct(Event $event, bool $withdraw = false)
    {
        $this->event = $event;
        $this->withdraw = $withdraw ? '_withdraw' : '';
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
            ->view('emails.event_info')
            ->subject($env . trans('email.events.review.subject' . $this->withdraw));
    }
}
