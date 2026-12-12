<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_years', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('code', 12); // e.g. 2026-27
            $table->date('start_date');
            $table->date('end_date');
            $table->string('status', 20)->default('open'); // open, closed
            $table->timestamps();

            $table->unique(['company_id', 'code']);
        });

        Schema::create('accounting_periods', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('financial_year_id')->constrained('financial_years')->cascadeOnDelete();
            $table->string('name', 40);
            $table->date('period_start');
            $table->date('period_end');
            $table->boolean('is_locked')->default(false);
            $table->timestamps();

            $table->index(['financial_year_id', 'period_start', 'period_end'], 'acc_periods_dates_idx');
        });

        Schema::create('accounts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('account_code', 30)->unique();
            $table->string('name', 160);
            $table->uuid('parent_id')->nullable()->index();
            $table->string('account_type', 20); // asset, liability, equity, income, expense
            $table->string('normal_balance', 10); // debit, credit
            $table->boolean('is_control')->default(false);
            $table->boolean('is_provisional')->default(true);
            $table->string('approval_status', 60)->default('awaiting CA approval');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('journal_entries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('voucher_no', 40)->nullable()->unique();
            $table->string('voucher_type', 20); // sales, purchase, receipt, payment, journal, contra, credit-note, debit-note
            $table->date('voucher_date');
            $table->foreignUuid('financial_year_id')->constrained('financial_years')->restrictOnDelete();
            $table->text('narration');
            $table->string('source_type', 60)->nullable();
            $table->uuid('source_id')->nullable();
            $table->string('status', 20)->default('draft'); // draft, posted, reversed
            $table->foreignUuid('created_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('posted_by')->nullable()->constrained('users')->restrictOnDelete();
            $table->timestamp('posted_at')->nullable();
            $table->uuid('reversal_of')->nullable()->index();
            $table->timestamps();

            $table->index(['company_id', 'voucher_date', 'status']);
        });

        Schema::create('journal_lines', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('journal_entry_id')->constrained('journal_entries')->cascadeOnDelete();
            $table->foreignUuid('account_id')->constrained('accounts')->restrictOnDelete();
            $table->decimal('debit', 14, 2)->default('0.00');
            $table->decimal('credit', 14, 2)->default('0.00');
            $table->string('party_type', 40)->nullable();
            $table->uuid('party_id')->nullable();
            $table->uuid('booking_id')->nullable()->index();
            $table->uuid('tax_code_id')->nullable();
            $table->timestamps();
        });

        $driver = DB::connection()->getDriverName();

        // DB triggers blocking UPDATE/DELETE on posted journal_entries and their lines (X-17)
        if ($driver === 'sqlite') {
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_update
                BEFORE UPDATE ON journal_entries
                WHEN OLD.status = 'posted'
                BEGIN
                    SELECT RAISE(ABORT, 'Posted journal entries are immutable and cannot be updated');
                END;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_delete
                BEFORE DELETE ON journal_entries
                WHEN OLD.status = 'posted'
                BEGIN
                    SELECT RAISE(ABORT, 'Posted journal entries are immutable and cannot be deleted');
                END;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_line_update
                BEFORE UPDATE ON journal_lines
                WHEN (SELECT status FROM journal_entries WHERE id = OLD.journal_entry_id) = 'posted'
                BEGIN
                    SELECT RAISE(ABORT, 'Posted journal lines are immutable and cannot be updated');
                END;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_line_delete
                BEFORE DELETE ON journal_lines
                WHEN (SELECT status FROM journal_entries WHERE id = OLD.journal_entry_id) = 'posted'
                BEGIN
                    SELECT RAISE(ABORT, 'Posted journal lines are immutable and cannot be deleted');
                END;
            ");
        } elseif ($driver === 'pgsql') {
            DB::unprepared("
                CREATE OR REPLACE FUNCTION prevent_posted_journal_mutation()
                RETURNS trigger AS \$\$
                BEGIN
                    IF OLD.status = 'posted' THEN
                        RAISE EXCEPTION 'Posted journal entries are immutable';
                    END IF;
                    RETURN COALESCE(NEW, OLD);
                END;
                \$\$ LANGUAGE plpgsql;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_update
                BEFORE UPDATE OR DELETE ON journal_entries
                FOR EACH ROW EXECUTE FUNCTION prevent_posted_journal_mutation();
            ");
        } elseif ($driver === 'mysql') {
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_update
                BEFORE UPDATE ON journal_entries
                FOR EACH ROW
                IF OLD.status = 'posted' THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Posted journal entries are immutable';
                END IF;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_posted_journal_delete
                BEFORE DELETE ON journal_entries
                FOR EACH ROW
                IF OLD.status = 'posted' THEN
                    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Posted journal entries are immutable';
                END IF;
            ");
        }
    }

    public function down(): void
    {
        $driver = DB::connection()->getDriverName();
        if ($driver === 'sqlite') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_line_delete;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_line_update;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_delete;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_update;');
        } elseif ($driver === 'pgsql') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_update ON journal_entries;');
            DB::unprepared('DROP FUNCTION IF EXISTS prevent_posted_journal_mutation();');
        } elseif ($driver === 'mysql') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_delete;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_posted_journal_update;');
        }

        Schema::dropIfExists('journal_lines');
        Schema::dropIfExists('journal_entries');
        Schema::dropIfExists('accounts');
        Schema::dropIfExists('accounting_periods');
        Schema::dropIfExists('financial_years');
    }
};
