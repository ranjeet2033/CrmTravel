<?php

namespace App\Enums;

enum QuotationStatus: string
{
    case DRAFT = 'draft';
    case PENDING_APPROVAL = 'pending_approval';
    case APPROVED = 'approved';
    case SENT = 'sent';
    case VIEWED = 'viewed';
    case REVISION_REQUESTED = 'revision_requested';
    case ACCEPTED = 'accepted';
    case REJECTED = 'rejected';
    case EXPIRED = 'expired';
    case WITHDRAWN = 'withdrawn';
}
