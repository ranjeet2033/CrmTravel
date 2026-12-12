<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('files', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('storage_key', 255)->unique();
            $table->string('file_name', 255);
            $table->string('mime_type', 120);
            $table->unsignedBigInteger('size');
            $table->string('checksum', 64);
            $table->foreignUuid('uploaded_by')->constrained('users')->restrictOnDelete();
            $table->string('access_class', 20)->default('private'); // private, internal, public
            $table->string('scan_status', 20)->default('clean'); // pending, clean, infected
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('system_settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('key', 120);
            $table->json('value')->nullable();
            $table->uuid('updated_by')->nullable();
            $table->timestamps();

            $table->unique(['company_id', 'key']);
        });

        Schema::create('number_sequences', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('type', 40); // lead, quotation, booking, invoice, receipt, voucher
            $table->string('financial_year', 10); // e.g. 2026-27
            $table->string('prefix', 40);
            $table->unsignedInteger('next_value')->default(1);
            $table->unsignedTinyInteger('padding')->default(4);
            $table->timestamps();

            $table->unique(['company_id', 'type', 'financial_year']);
        });

        Schema::create('approvals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('entity_type', 80);
            $table->uuid('entity_id');
            $table->foreignUuid('requested_by')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('approver_id')->nullable()->constrained('users')->restrictOnDelete();
            $table->string('status', 20)->default('pending'); // pending, approved, rejected, cancelled
            $table->text('remarks')->nullable();
            $table->timestamp('decided_at')->nullable();
            $table->timestamps();

            $table->index(['entity_type', 'entity_id']);
            $table->index(['status', 'approver_id']);
        });

        Schema::create('approval_limits', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('role_id')->nullable()->constrained('roles')->cascadeOnDelete();
            $table->foreignUuid('employee_id')->nullable()->constrained('employees')->cascadeOnDelete();
            $table->string('module', 60);
            $table->decimal('max_discount_percent', 5, 2)->default('0.00');
            $table->decimal('max_discount_amount', 14, 2)->default('0.00');
            $table->decimal('credit_override_limit', 14, 2)->default('0.00');
            $table->timestamps();

            $table->index(['company_id', 'module']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('approval_limits');
        Schema::dropIfExists('approvals');
        Schema::dropIfExists('number_sequences');
        Schema::dropIfExists('system_settings');
        Schema::dropIfExists('files');
    }
};
