<?php

namespace App\Mail;

use App\Enums\SchedulingTypeEnum;
use App\Event;
use App\EventInstance;
use App\Organiser;
use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;
use App;

class FollowerMail extends Mailable
{
    use Queueable, SerializesModels;

    public $text;
    public $organiser;
    public $events;
    public $event;

    /**
     * Create a new message instance.
     * @param Organiser $organiser
     * @param string $text
     * @param \Illuminate\Database\Eloquent\Collection $events
     */
    public function __construct(Organiser $organiser, $text, $events)
    {
        $this->organiser = $organiser;
        $this->text = $text;
        $this->events = $events;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $env = $this->hasTo(config('app.email')) ? '[' . env('API_ENV') . '] ' : '';
        $subject = trans('email.subs.subject', ['title' => ll($this->organiser->title) ?? $this->organiser->alias]);

        if ($this->events->count() > 1) {
            return $this
                ->view('emails.subscription_many_events')
                ->subject($env . $subject);
        } else {
            $this->event = $this->events->first();

            return $this
                ->view('emails.subscription_one_event')
                ->subject($env . $subject);
        }
    }
}
