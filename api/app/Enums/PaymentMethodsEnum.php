<?php

namespace App\Enums;

class PaymentMethodsEnum extends Enum
{
    const CASH = 'CASH';
    const BANK_TRANSFER = 'BANK_TRANSFER';
    const BANK_CARD = 'BANK_CARD';
    const ONLINE_BOOKING = 'ONLINE_BOOKING';
}