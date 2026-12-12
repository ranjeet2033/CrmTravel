<?php

namespace App\Enums;

enum BookingFinancialStatus: string
{
    case AWAITING_ADVANCE = 'awaiting_advance';
    case PARTIALLY_PAID = 'partially_paid';
    case FULLY_PAID = 'fully_paid';
    case OVERDUE = 'overdue';
    case REFUND_DUE = 'refund_due';
    case REFUNDED = 'refunded';
}
