<?php

namespace App\Enums;

enum LeadStatus: string
{
    case NEW = 'new';
    case ASSIGNED = 'assigned';
    case CONTACTED = 'contacted';
    case REQUIREMENT_CAPTURED = 'requirement_captured';
    case QUOTATION_IN_PROGRESS = 'quotation_in_progress';
    case QUOTED = 'quoted';
    case FOLLOW_UP = 'follow_up';
    case CONVERTED = 'converted';
    case LOST = 'lost';
    case CLOSED = 'closed';
}
