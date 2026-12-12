<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case PENDING = 'pending';
    case CLEARED = 'cleared';
    case BOUNCED = 'bounced';
    case RECONCILED = 'reconciled';
    case REVERSED = 'reversed';
    case REFUNDED = 'refunded';
}
