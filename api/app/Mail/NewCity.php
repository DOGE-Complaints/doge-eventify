<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;

class NewCity extends Mailable
{
    use Queueable, SerializesModels;

    public $city;
    public $email;
    public $msg;
    public $location;
    public $ip;

    /**
     * Create a new message instance.
     * @param string $city
     * @param string $email
     * @param string $message
     * @param string $location
     */
    public function __construct(string $city, string $email, $message = null, $location = null)
    {
        $this->city = $city;
        $this->email = $email;
        $this->msg = $message;
        $this->location = $location;
        $this->ip = Request::ip();
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this
            ->view('emails.new_city')
            ->subject(trans('email.new_city.subject'));
    }
}
