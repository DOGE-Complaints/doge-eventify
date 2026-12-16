<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;

class EmailConfirmation extends Mailable
{
    use Queueable, SerializesModels;

    public $confirmationCode;
    public $email;

    /**
     * Create a new message instance.
     * @param string $confirmationCode
     * @param string $email
     */
    public function __construct(string $confirmationCode, string $email)
    {
        $this->confirmationCode = $confirmationCode;
        $this->email = $email;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        return $this
            ->view('emails.confirmation')
            ->subject(trans('email.confirmation.subject'));
    }
}
