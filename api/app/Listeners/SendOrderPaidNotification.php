<?php

namespace App\Listeners;

use Illuminate\Support\Facades\Mail;
use App\Events\OrderPaid;
use \App\Mail\OrderPaid as OrderPaidMail;
use Illuminate\Contracts\Queue\ShouldQueue;

class SendOrderPaidNotification implements ShouldQueue
{
    public $connection = 'redis';

    public $queue = 'listeners';

    /**
     * Create the event listener.
     *
     * @return void
     */
    public function __construct()
    {
        //
    }

    /**
     * Handle the event.
     *
     * @param  OrderPaid  $event
     * @return void
     */
    public function handle(OrderPaid $event)
    {
        Mail::to(config('app.email'))->send(new OrderPaidMail($event->order));
    }
}
