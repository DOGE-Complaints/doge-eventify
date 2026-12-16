<?php

namespace App\Enums;

class PaymentStatusEnum extends Enum
{
    const OPEN ='OPEN';
    const CANCELLED = 'CANCELLED';
    const EXPIRED = 'EXPIRED';
    const FAILED = 'FAILED';
    const PENDING = 'PENDING';
    const PAID = 'PAID';
    const PAIDOUT = 'PAIDOUT';
    const REFUNDED = 'REFUNDED';
    const CHARGED_BACK = 'CHARGED_BACK';
}