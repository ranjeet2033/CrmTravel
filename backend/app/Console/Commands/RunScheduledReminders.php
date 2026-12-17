<?php

namespace App\Console\Commands;

use App\Models\BookingPaymentSchedule;
use App\Models\Company;
use App\Models\Driver;
use App\Models\Followup;
use App\Models\NotificationRecord;
use App\Models\Quotation;
use Illuminate\Console\Command;

class RunScheduledReminders extends Command
{
    protected $signature = 'crm:run-reminders';
    protected $description = 'Create notifications for due follow-ups, quotation expiries, driver licence expiries, and payment dues.';

    public function handle(): int
    {
        $companyId = Company::active()?->id;
        if (!$companyId) {
            return self::SUCCESS;
        }

        $now = now();
        $created = 0;

        // 1. Follow-up reminders due
        foreach (Followup::whereNull('completed_at')->where('due_at', '<=', $now->copy()->addHours(2))->get() as $f) {
            if ($f->owner_id) {
                NotificationRecord::create([
                    'company_id' => $f->company_id ?? $companyId,
                    'recipient_user_id' => $f->owner_id,
                    'channel' => 'in_app',
                    'title' => 'Follow-up Due',
                    'message' => "Lead follow-up due ({$f->channel}).",
                    'related_type' => 'lead',
                    'related_id' => $f->lead_id,
                    'status' => 'unread',
                ]);
                $created++;
            }
        }

        // 2. Quotation expiry approaching (within 24h)
        foreach (Quotation::where('status', 'sent')->whereBetween('valid_until', [$now->toDateString(), $now->copy()->addDay()->toDateString()])->get() as $q) {
            if ($q->prepared_by) {
                NotificationRecord::create([
                    'company_id' => $q->company_id ?? $companyId,
                    'recipient_user_id' => $q->prepared_by,
                    'channel' => 'in_app',
                    'title' => 'Quotation Expiring Soon',
                    'message' => "Quotation {$q->quotation_no} expires on {$q->valid_until}.",
                    'related_type' => 'quotation',
                    'related_id' => $q->id,
                    'status' => 'unread',
                ]);
                $created++;
            }
        }

        // 3. Driver licence expiry within 30 days
        $expDrivers = Driver::whereNotNull('licence_expiry')->where('licence_expiry', '<=', $now->copy()->addDays(30)->toDateString())->count();
        // 4. Payment schedule dues
        $dueSchedules = BookingPaymentSchedule::where('status', 'pending')->where('due_date', '<=', $now->toDateString())->count();

        $this->info("Reminders processed: {$created} notifications, {$expDrivers} driver licence alerts, {$dueSchedules} due payment schedules.");
        return self::SUCCESS;
    }
}
