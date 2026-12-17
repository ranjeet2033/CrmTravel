<?php

namespace App\Services;

use App\Models\AccountingPeriod;
use App\Models\Company;
use App\Models\FinancialYear;
use App\Models\JournalEntry;
use App\Models\JournalLine;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AccountingService
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly NumberingService $numberingService
    ) {}

    public function createDraft(array $data, User $actor): JournalEntry
    {
        $company = !empty($actor->company_id) ? Company::findOrFail($actor->company_id) : Company::active();
        $fy = FinancialYear::where('company_id', $company->id)
            ->where('start_date', '<=', $data['voucher_date'])
            ->where('end_date', '>=', $data['voucher_date'])
            ->first();

        if (!$fy) {
            throw ValidationException::withMessages([
                'voucher_date' => ['No financial year covers this voucher date.'],
            ]);
        }

        $this->validateLines($data['lines']);

        return DB::transaction(function () use ($data, $company, $fy, $actor) {
            $entry = JournalEntry::create([
                'company_id' => $company->id,
                'voucher_type' => $data['voucher_type'],
                'voucher_date' => $data['voucher_date'],
                'financial_year_id' => $fy->id,
                'narration' => $data['narration'],
                'source_type' => $data['source_type'] ?? null,
                'source_id' => $data['source_id'] ?? null,
                'status' => 'draft',
                'created_by' => $actor->id,
            ]);

            foreach ($data['lines'] as $line) {
                JournalLine::create([
                    'journal_entry_id' => $entry->id,
                    'account_id' => $line['account_id'],
                    'debit' => number_format((float) ($line['debit'] ?? 0), 2, '.', ''),
                    'credit' => number_format((float) ($line['credit'] ?? 0), 2, '.', ''),
                    'party_type' => $line['party_type'] ?? null,
                    'party_id' => $line['party_id'] ?? null,
                    'booking_id' => $line['booking_id'] ?? null,
                    'tax_code_id' => $line['tax_code_id'] ?? null,
                ]);
            }

            $this->auditService->log('journal.create_draft', 'journal_entry', $entry->id, null, $entry->toArray(), $actor);

            return $entry->load('lines.account');
        });
    }

    public function post(JournalEntry $entry, User $actor, bool $bypassMakerChecker = false): JournalEntry
    {
        return DB::transaction(function () use ($entry, $actor, $bypassMakerChecker) {
            $locked = JournalEntry::with('lines')->lockForUpdate()->findOrFail($entry->id);

            if ($locked->status !== 'draft') {
                throw new HttpException(400, 'Only draft journal entries can be posted.');
            }

            // BR-006: Manual journals require maker-checker
            if (!$bypassMakerChecker && $locked->voucher_type === 'journal' && $locked->source_type === null && $locked->created_by === $actor->id) {
                throw new HttpException(403, 'Maker-checker required: creator cannot post their own manual journal.');
            }

            $fy = FinancialYear::findOrFail($locked->financial_year_id);
            if ($fy->status !== 'open') {
                throw ValidationException::withMessages([
                    'financial_year_id' => ['Cannot post to a closed financial year.'],
                ]);
            }

            $period = AccountingPeriod::where('financial_year_id', $fy->id)
                ->where('period_start', '<=', $locked->voucher_date->toDateString())
                ->where('period_end', '>=', $locked->voucher_date->toDateString())
                ->first();

            if ($period && $period->is_locked) {
                throw ValidationException::withMessages([
                    'voucher_date' => ["Accounting period ({$period->name}) is locked."],
                ]);
            }

            if ($locked->lines->count() < 2) {
                throw ValidationException::withMessages([
                    'lines' => ['Journal entry must have at least 2 balanced lines.'],
                ]);
            }

            $totalDebit = '0.00';
            $totalCredit = '0.00';
            foreach ($locked->lines as $line) {
                $d = (string) $line->debit;
                $c = (string) $line->credit;
                if (bccomp($d, '0.00', 2) < 0 || bccomp($c, '0.00', 2) < 0) {
                    throw ValidationException::withMessages(['lines' => ['Negative debit/credit is not allowed.']]);
                }
                $dPos = bccomp($d, '0.00', 2) > 0;
                $cPos = bccomp($c, '0.00', 2) > 0;
                if ($dPos === $cPos) {
                    throw ValidationException::withMessages(['lines' => ['Each line must have exactly one of debit or credit non-zero.']]);
                }
                $totalDebit = bcadd($totalDebit, $d, 2);
                $totalCredit = bcadd($totalCredit, $c, 2);
            }

            if (bccomp($totalDebit, '0.00', 2) <= 0 || bccomp($totalDebit, $totalCredit, 2) !== 0) {
                throw ValidationException::withMessages([
                    'lines' => ["Unbalanced journal entry: Debit ({$totalDebit}) must equal Credit ({$totalCredit})."],
                ]);
            }

            $voucherNo = $this->numberingService->nextNumber($locked->company_id, 'voucher', $fy->code);

            $locked->update([
                'voucher_no' => $voucherNo,
                'status' => 'posted',
                'posted_by' => $actor->id,
                'posted_at' => now(),
            ]);

            $this->auditService->log('journal.post', 'journal_entry', $locked->id, null, [
                'voucher_no' => $voucherNo,
                'total' => $totalDebit,
            ], $actor);

            return $locked->fresh('lines.account');
        });
    }

    public function reverse(JournalEntry $original, User $actor, string $reason): JournalEntry
    {
        if ($original->status !== 'posted') {
            throw new HttpException(400, 'Only posted journal entries can be reversed.');
        }

        if (JournalEntry::where('reversal_of', $original->id)->exists()) {
            throw new HttpException(409, 'This journal entry has already been reversed.');
        }

        return DB::transaction(function () use ($original, $actor, $reason) {
            $original->load('lines');

            $rev = JournalEntry::create([
                'company_id' => $original->company_id,
                'voucher_type' => $original->voucher_type,
                'voucher_date' => now('Asia/Kolkata')->toDateString(),
                'financial_year_id' => $original->financial_year_id,
                'narration' => "Reversal of {$original->voucher_no}: {$reason}",
                'source_type' => 'reversal',
                'source_id' => $original->id,
                'status' => 'draft',
                'created_by' => $actor->id,
                'reversal_of' => $original->id,
            ]);

            foreach ($original->lines as $line) {
                JournalLine::create([
                    'journal_entry_id' => $rev->id,
                    'account_id' => $line->account_id,
                    'debit' => $line->credit,
                    'credit' => $line->debit,
                    'party_type' => $line->party_type,
                    'party_id' => $line->party_id,
                    'booking_id' => $line->booking_id,
                    'tax_code_id' => $line->tax_code_id,
                ]);
            }

            $postedRev = $this->post($rev, $actor, true);
            $this->auditService->log('journal.reverse', 'journal_entry', $original->id, null, [
                'reversal_id' => $postedRev->id,
                'reversal_voucher_no' => $postedRev->voucher_no,
            ], $actor);

            return $postedRev;
        });
    }

    private function validateLines(array $lines): void
    {
        if (count($lines) < 2) {
            throw ValidationException::withMessages(['lines' => ['At least 2 journal lines are required.']]);
        }

        foreach ($lines as $idx => $line) {
            $d = number_format((float) ($line['debit'] ?? 0), 2, '.', '');
            $c = number_format((float) ($line['credit'] ?? 0), 2, '.', '');
            if (bccomp($d, '0.00', 2) < 0 || bccomp($c, '0.00', 2) < 0) {
                throw ValidationException::withMessages(["lines.{$idx}" => ['Debit and credit cannot be negative.']]);
            }
            $dPos = bccomp($d, '0.00', 2) > 0;
            $cPos = bccomp($c, '0.00', 2) > 0;
            if ($dPos === $cPos) {
                throw ValidationException::withMessages(["lines.{$idx}" => ['Each line must have exactly one of debit or credit non-zero.']]);
            }
        }
    }
}
