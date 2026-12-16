<?php

namespace App\Enums;

class TicketStatusEnum extends Enum
{
    static $name = 'ticket_status';

    const RESERVED = 'RESERVED';
    const CONFIRMED = 'CONFIRMED';
    const PAID = 'PAID';
    const CANCELED = 'CANCELED';
}
