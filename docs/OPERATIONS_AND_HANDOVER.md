# JUST Tours CRM — Operations, Security & Handover Manual

## 1. Admin & User Manuals (Summary)
- **CRM Staff**: Sign in at `/login` -> navigate via permission-filtered sidebar (Leads -> Packages -> Quotations -> Bookings -> Operations -> GST & Invoicing -> Settlement -> Reports -> Communication -> HR -> Support Queue).
- **B2B Partner Portal**: Sign in at `/agent/login` -> submit enquiries at `/agent/enquiries/new`, accept/revise quotes at `/agent/quotations`, convert to booking at `/agent/bookings`, download signed documents at `/agent/documents`, view ledger & ageing at `/agent/ledger`.
- **B2C Guest Portal**: Register/Sign in at `/customer/login` -> submit enquiries, accept quotes, pay via hosted checkout at `/customer/payments` (verified server-side via webhook), request amendments, submit feedback.

## 2. UAT Acceptance Scripts
1. **B2C Flow**: Register customer -> Create enquiry -> Staff creates & sends quote -> Customer accepts -> Customer books -> Hosted payment session -> Verified webhook -> Receipt created & booking marked `fully_paid`.
2. **B2B Flow**: Agent submits enquiry -> Staff quotes -> Agent accepts & converts -> Booking confirmed -> Invoice posted -> Receipt allocated -> Agent ledger & ageing match GL `1300`.
3. **Accounting & GST**: Post sales & purchase invoices -> Review ITC (`BR-014`) -> Verify GST Register (`ACC-012`) & Trial Balance (`ACC-004`) balance (`SUM(debit) == SUM(credit)`).

## 3. Horizontal Scaling & Infrastructure Notes
- Stateless REST API (`/api/v1`) using DB-backed `auth_tokens` and Redis cache/queue (`QUEUE_CONNECTION=redis`).
- Multiple PHP-FPM/Nginx app nodes can scale behind a load balancer; `NumberingService` uses `DB::transaction` + `lockForUpdate()` for gap-free voucher/invoice sequences.
- Shared private file storage (S3-compatible disk) recommended across app nodes for `files` and signed downloads.
- Queue workers (`php artisan queue:work --tries=3 --backoff=10,60,300`) and single scheduler (`php artisan schedule:run`).

## 4. Backup, RPO & RTO
- **RPO**: <= 24 hours (encrypted daily `pg_dump` + WAL archiving / PITR).
- **RTO**: <= 8 hours (automated restore via `deploy/backup-restore.sh` + `php artisan migrate --force`).

## 5. Handover Checklist (SRS 16.3)
- [ ] Git repository ownership transferred to client organization.
- [ ] Cloud hosting, PostgreSQL, Redis, and S3 bucket credentials rotated and stored in Secrets Manager.
- [ ] Secrets inventory: `APP_KEY`, `DB_PASSWORD`, `WEBHOOK_SECRET`, WhatsApp/Email/SMS provider keys, Payment Gateway keys.
- [ ] Apple Developer & Google Play Console accounts (if wrapping PWA with Capacitor for store distribution).
- [ ] CA sign-off on provisional Chart of Accounts (`accounts`) and GST Tax Codes (`tax_codes`).

## 6. Defect Register
- **Open Critical/High Defects**: `0` (All 61+ PHPUnit gate tests and Vitest suites passing).
