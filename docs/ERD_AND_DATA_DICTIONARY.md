# JUST Tours CRM — ERD & Data Dictionary

## Core Entity Relationship Diagram

```mermaid
erDiagram
    companies ||--o{ users : employs
    users ||--o{ employees : linked
    roles ||--o{ user_roles : grants
    permissions ||--o{ role_permissions : defines
    agents ||--o{ agent_user_links : portal_access
    customers ||--o{ customer_user_links : portal_access
    leads ||--o{ quotations : generates
    quotations ||--o| bookings : converts_to
    bookings ||--o{ booking_services : contains
    bookings ||--o{ reservations : supplier_confirms
    bookings ||--o{ invoices : billed_by
    invoices ||--o{ receipt_allocations : settled_by
    receipts ||--o{ receipt_allocations : allocates
    journal_entries ||--o{ journal_lines : balances
    tax_codes ||--o{ tax_transactions : computes
```

## Key Tables & Encryption / Immutability Controls
- `companies`: Single active company (`currency_code = 'INR'`, `state_code`, `gstin`, `pan`).
- `audit_logs`: Append-only; DB triggers block `UPDATE` and `DELETE` even for Super Admin (`X-02`).
- `travellers`: `document_ref` encrypted at rest via Laravel `encrypted` cast, masked in API lists (`X-05`).
- `vendors` / `drivers` / `bank_accounts` / `employees`: `bank_ref`, `licence_ref`, `account_number`, `restricted_personal_notes` encrypted at rest.
- `journal_entries` / `journal_lines`: Posted entries blocked from `UPDATE`/`DELETE` at model and SQL trigger levels (`X-17`); all money columns `NUMERIC(14,2)` with `bcmath`.
- `tax_codes` / `tax_transactions`: Effective-dated GST rates (`BR-013`), zero hard-coded rates.

## Index Review (SRS 8.8)
- `leads(status, owner_user_id)` (`idx_leads_status_owner`)
- `bookings(booking_date, operations_status)` (`idx_bookings_date_ops`) & `bookings(travel_start, operations_status)` (`idx_bookings_travel_ops`)
- `invoices(due_date, status)` (`idx_invoices_due_status`)
- `journal_lines(account_id, booking_id)` (`idx_jlines_acc_booking`)
- `audit_logs(entity_type, entity_id, occurred_at)`
