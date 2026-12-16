<?php

namespace App\Mail;

use App\Organiser;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;

class OrganiserApproved extends Mailable
{
    use Queueable, SerializesModels;

    public $organiser;

    /**
     * Create a new message instance.
     * @param Organiser $organiser
     */
    public function __construct(Organiser $organiser)
    {
        $this->organiser = $organiser;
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
            ->view('emails.profile_approved')
            ->subject($env . trans('email.organisers.approved.subject'));
    }
}
