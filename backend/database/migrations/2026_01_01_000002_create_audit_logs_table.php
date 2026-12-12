<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->nullable()->index();
            $table->uuid('actor_id')->nullable()->index();
            $table->string('action', 100)->index();
            $table->string('entity_type', 100)->index();
            $table->string('entity_id', 64)->nullable()->index();
            $table->json('before_json')->nullable();
            $table->json('after_json')->nullable();
            $table->string('ip', 45)->nullable();
            $table->string('user_agent', 255)->nullable();
            $table->string('request_id', 64)->nullable();
            $table->timestamp('occurred_at')->useCurrent()->index();
        });

        $driver = DB::connection()->getDriverName();

        if ($driver === 'sqlite') {
            DB::unprepared("
                CREATE TRIGGER prevent_audit_logs_update
                BEFORE UPDATE ON audit_logs
                BEGIN
                    SELECT RAISE(ABORT, 'audit_logs is append-only and cannot be updated');
                END;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_audit_logs_delete
                BEFORE DELETE ON audit_logs
                BEGIN
                    SELECT RAISE(ABORT, 'audit_logs is append-only and cannot be deleted');
                END;
            ");
        } elseif ($driver === 'pgsql') {
            DB::unprepared("
                CREATE OR REPLACE FUNCTION prevent_audit_logs_mutation()
                RETURNS trigger AS \$\$
                BEGIN
                    RAISE EXCEPTION 'audit_logs is append-only and cannot be modified or deleted';
                END;
                \$\$ LANGUAGE plpgsql;
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_audit_logs_update
                BEFORE UPDATE OR DELETE ON audit_logs
                FOR EACH ROW EXECUTE FUNCTION prevent_audit_logs_mutation();
            ");
        } elseif ($driver === 'mysql') {
            DB::unprepared("
                CREATE TRIGGER prevent_audit_logs_update
                BEFORE UPDATE ON audit_logs
                FOR EACH ROW
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs is append-only and cannot be updated';
            ");
            DB::unprepared("
                CREATE TRIGGER prevent_audit_logs_delete
                BEFORE DELETE ON audit_logs
                FOR EACH ROW
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'audit_logs is append-only and cannot be deleted';
            ");
        }
    }

    public function down(): void
    {
        $driver = DB::connection()->getDriverName();

        if ($driver === 'sqlite') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_audit_logs_update;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_audit_logs_delete;');
        } elseif ($driver === 'pgsql') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_audit_logs_update ON audit_logs;');
            DB::unprepared('DROP FUNCTION IF EXISTS prevent_audit_logs_mutation();');
        } elseif ($driver === 'mysql') {
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_audit_logs_update;');
            DB::unprepared('DROP TRIGGER IF EXISTS prevent_audit_logs_delete;');
        }

        Schema::dropIfExists('audit_logs');
    }
};
