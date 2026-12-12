<?php

namespace App\Enums;

enum ReservationStatus: string
{
    case DRAFT = 'draft';
    case REQUESTED = 'requested';
    case CONFIRMED = 'confirmed';
    case REJECTED = 'rejected';
    case CANCELLED = 'cancelled';
    case COMPLETED = 'completed';
}
