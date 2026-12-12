<?php

namespace App\Enums;

enum BookingOperationsStatus: string
{
    case PENDING = 'pending';
    case CONFIRMED = 'confirmed';
    case IN_OPERATIONS = 'in_operations';
    case COMPLETED = 'completed';
    case CANCELLED = 'cancelled';
}
