<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Scope single-tenant unique code/number constraints by company_id so multi-tenant
     * SaaS accounts can maintain isolated ledgers, tax codes, templates, and sequences.
     *
     * @var array<string, list<string>>
     */
    private array $scopedUniques = [
        'accounts' => ['account_code'],
        'tax_codes' => ['code'],
        'leave_types' => ['code'],
        'message_templates' => ['template_name'],
        'attribution_rules' => ['rule_key'],
        'agents' => ['agent_code'],
        'customers' => ['customer_code'],
        'vendors' => ['vendor_code'],
        'employees' => ['employee_code'],
        'packages' => ['package_code'],
        'vehicles' => ['registration_no'],
        'leads' => ['lead_no'],
        'quotations' => ['quotation_no', 'revision_no'],
        'bookings' => ['booking_no'],
        'invoices' => ['invoice_no'],
        'receipts' => ['receipt_no'],
        'payments' => ['payment_no'],
        'credit_debit_notes' => ['note_no'],
        'vouchers' => ['voucher_no'],
        'support_tickets' => ['ticket_no'],
    ];

    public function up(): void
    {
        foreach ($this->scopedUniques as $tableName => $cols) {
            if (!Schema::hasTable($tableName) || !Schema::hasColumn($tableName, 'company_id')) {
                continue;
            }

            $indexes = Schema::getIndexes($tableName);
            $oldIndexName = $this->findUniqueIndexName($indexes, $cols);
            $scopedCols = ['company_id', ...$cols];
            $hasScoped = $this->findUniqueIndexName($indexes, $scopedCols) !== null;

            Schema::table($tableName, function (Blueprint $table) use ($oldIndexName, $hasScoped, $scopedCols) {
                if ($oldIndexName !== null) {
                    $table->dropUnique($oldIndexName);
                }
                if (!$hasScoped) {
                    $table->unique($scopedCols);
                }
            });
        }
    }

    public function down(): void
    {
        foreach ($this->scopedUniques as $tableName => $cols) {
            if (!Schema::hasTable($tableName) || !Schema::hasColumn($tableName, 'company_id')) {
                continue;
            }

            $indexes = Schema::getIndexes($tableName);
            $scopedCols = ['company_id', ...$cols];
            $scopedIndexName = $this->findUniqueIndexName($indexes, $scopedCols);
            $hasOld = $this->findUniqueIndexName($indexes, $cols) !== null;

            Schema::table($tableName, function (Blueprint $table) use ($scopedIndexName, $hasOld, $cols) {
                if ($scopedIndexName !== null) {
                    $table->dropUnique($scopedIndexName);
                }
                if (!$hasOld) {
                    $table->unique($cols);
                }
            });
        }
    }

    /**
     * @param list<array<string, mixed>> $indexes
     * @param list<string> $targetCols
     */
    private function findUniqueIndexName(array $indexes, array $targetCols): ?string
    {
        foreach ($indexes as $ix) {
            if (!empty($ix['unique']) && empty($ix['primary']) && ($ix['columns'] ?? []) === $targetCols) {
                return (string) $ix['name'];
            }
        }
        return null;
    }
};
