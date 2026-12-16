<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Contracts\Queue\ShouldQueue;
use Request;

class TableData extends Mailable
{
    use Queueable, SerializesModels;

    public $data;

    /**
     * Create a new message instance.
     * @param string $subject
     * @param array $data
     */
    public function __construct(string $subject, array $data)
    {
        $this->subject($subject);
        $this->data = $data;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $env = $this->hasTo(config('app.email')) ?
            '[' . env('API_ENV') . '] '
            : '';

        return $this
            ->view('emails.table_data')
            ->subject($env . $this->subject);
    }
}
