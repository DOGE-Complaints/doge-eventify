<?php

namespace App\Enums;

class ReviewStatusEnum extends Enum
{
    const NULL = null;
    const IN_REVIEW = 'IN_REVIEW';
    const APPROVED = 'APPROVED';
    const DISAPPROVED = 'DISAPPROVED';
}