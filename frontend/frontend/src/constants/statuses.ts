export type StatusTone = 'emerald' | 'sky' | 'amber' | 'rose' | 'slate' | 'violet';

export interface StatusMeta {
  value: string;
  label: string;
  tone: StatusTone;
}

export const LEAD_STATUSES = [
  'new',
  'assigned',
  'contacted',
  'no_response',
  'pipelined',
  'requirement_captured',
  'quotation_in_progress',
  'quoted',
  'follow_up',
  'converted',
  'lost',
  'invalid',
  'postponed',
  'closed',
] as const;

export const QUOTATION_STATUSES = [
  'draft',
  'pending_approval',
  'approved',
  'sent',
  'viewed',
  'revision_requested',
  'accepted',
  'rejected',
  'expired',
  'withdrawn',
] as const;

export const BOOKING_FINANCIAL_STATUSES = [
  'awaiting_advance',
  'partially_paid',
  'fully_paid',
  'overdue',
  'refund_due',
  'refunded',
] as const;

export const BOOKING_OPERATIONS_STATUSES = [
  'pending',
  'confirmed',
  'in_operations',
  'completed',
  'cancelled',
] as const;

export const RESERVATION_STATUSES = [
  'draft',
  'requested',
  'confirmed',
  'rejected',
  'cancelled',
  'completed',
] as const;

export const INVOICE_STATUSES = [
  'draft',
  'posted',
  'partially_paid',
  'paid',
  'overdue',
  'cancelled',
  'credit_note',
] as const;

export const PAYMENT_STATUSES = [
  'pending',
  'cleared',
  'bounced',
  'reconciled',
  'reversed',
  'refunded',
] as const;

export const SYSTEM_STATUSES = [
  'active',
  'inactive',
  'locked',
  'healthy',
  'degraded',
  'clean',
  'infected',
  'unread',
  'read',
] as const;

export const STATUS_REGISTRY: Record<string, StatusMeta> = {
  // Lead (SRS 6.4 + Query Pipeline)
  new: { value: 'new', label: 'New', tone: 'sky' },
  assigned: { value: 'assigned', label: 'Assigned', tone: 'sky' },
  contacted: { value: 'contacted', label: 'Contacted', tone: 'sky' },
  no_response: { value: 'no_response', label: 'No Response', tone: 'slate' },
  pipelined: { value: 'pipelined', label: 'Pipelined', tone: 'violet' },
  requirement_captured: { value: 'requirement_captured', label: 'Requirement Captured', tone: 'violet' },
  quotation_in_progress: { value: 'quotation_in_progress', label: 'Quotation in Progress', tone: 'amber' },
  quoted: { value: 'quoted', label: 'Package Sent', tone: 'amber' },
  follow_up: { value: 'follow_up', label: 'Follow Up', tone: 'amber' },
  converted: { value: 'converted', label: 'Confirmed', tone: 'emerald' },
  lost: { value: 'lost', label: 'Lost', tone: 'rose' },
  invalid: { value: 'invalid', label: 'Invalid', tone: 'rose' },
  postponed: { value: 'postponed', label: 'Postponed', tone: 'slate' },
  closed: { value: 'closed', label: 'Closed', tone: 'slate' },

  // Quotation
  draft: { value: 'draft', label: 'Draft', tone: 'slate' },
  pending_approval: { value: 'pending_approval', label: 'Pending Approval', tone: 'amber' },
  approved: { value: 'approved', label: 'Approved', tone: 'emerald' },
  sent: { value: 'sent', label: 'Sent', tone: 'sky' },
  viewed: { value: 'viewed', label: 'Viewed', tone: 'sky' },
  revision_requested: { value: 'revision_requested', label: 'Revision Requested', tone: 'violet' },
  accepted: { value: 'accepted', label: 'Accepted', tone: 'emerald' },
  rejected: { value: 'rejected', label: 'Rejected', tone: 'rose' },
  expired: { value: 'expired', label: 'Expired', tone: 'slate' },
  withdrawn: { value: 'withdrawn', label: 'Withdrawn', tone: 'rose' },

  // Booking Financial
  awaiting_advance: { value: 'awaiting_advance', label: 'Awaiting Advance', tone: 'amber' },
  partially_paid: { value: 'partially_paid', label: 'Partially Paid', tone: 'amber' },
  fully_paid: { value: 'fully_paid', label: 'Fully Paid', tone: 'emerald' },
  refund_due: { value: 'refund_due', label: 'Refund Due', tone: 'violet' },
  refunded: { value: 'refunded', label: 'Refunded', tone: 'violet' },

  // Booking Operations
  pending: { value: 'pending', label: 'Pending', tone: 'amber' },
  confirmed: { value: 'confirmed', label: 'Confirmed', tone: 'emerald' },
  in_operations: { value: 'in_operations', label: 'In Operations', tone: 'sky' },
  completed: { value: 'completed', label: 'Completed', tone: 'emerald' },
  cancelled: { value: 'cancelled', label: 'Cancelled', tone: 'rose' },

  // Reservation
  requested: { value: 'requested', label: 'Requested', tone: 'sky' },
  waitlisted: { value: 'waitlisted', label: 'Waitlisted', tone: 'amber' },
  amended: { value: 'amended', label: 'Amended', tone: 'violet' },
  no_show: { value: 'no_show', label: 'No Show', tone: 'rose' },

  // Invoice
  posted: { value: 'posted', label: 'Posted', tone: 'sky' },
  paid: { value: 'paid', label: 'Paid', tone: 'emerald' },
  overdue: { value: 'overdue', label: 'Overdue', tone: 'rose' },
  credit_note: { value: 'credit_note', label: 'Credit Note', tone: 'violet' },

  // Payment
  cleared: { value: 'cleared', label: 'Cleared', tone: 'emerald' },
  bounced: { value: 'bounced', label: 'Bounced', tone: 'rose' },
  reconciled: { value: 'reconciled', label: 'Reconciled', tone: 'emerald' },
  reversed: { value: 'reversed', label: 'Reversed', tone: 'rose' },

  // System / User / Health
  active: { value: 'active', label: 'Active', tone: 'emerald' },
  inactive: { value: 'inactive', label: 'Inactive', tone: 'slate' },
  locked: { value: 'locked', label: 'Locked', tone: 'rose' },
  healthy: { value: 'healthy', label: 'Healthy', tone: 'emerald' },
  degraded: { value: 'degraded', label: 'Degraded', tone: 'amber' },
  clean: { value: 'clean', label: 'Clean', tone: 'emerald' },
  infected: { value: 'infected', label: 'Infected', tone: 'rose' },
  unread: { value: 'unread', label: 'Unread', tone: 'sky' },
  read: { value: 'read', label: 'Read', tone: 'slate' },
};

export function getStatusMeta(status: string | null | undefined): StatusMeta {
  const key = (status || 'unknown').toLowerCase().trim();
  return (
    STATUS_REGISTRY[key] || {
      value: key,
      label: key.replace(/_/g, ' '),
      tone: 'slate',
    }
  );
}
