<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('agents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('agent_code', 40)->unique();
            $table->string('legal_name', 200);
            $table->string('trading_name', 200);
            $table->string('contact_name', 150);
            $table->string('mobile', 20);
            $table->string('email', 191);
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('pin', 10)->nullable();
            $table->string('pan', 10)->nullable();
            $table->string('gstin', 15)->nullable()->unique();
            $table->string('category', 60)->default('retail'); // retail, corporate, dmc, consolidator
            $table->decimal('negotiated_rate', 5, 2)->default('0.00');
            $table->decimal('commission', 5, 2)->default('0.00');
            $table->decimal('credit_limit', 14, 2)->default('0.00');
            $table->unsignedInteger('credit_days')->default(0);
            $table->string('kyc_status', 30)->default('pending'); // pending, verified, approved, rejected
            $table->string('status', 20)->default('active'); // active, inactive, blocked
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
        });

        Schema::create('agent_rates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->json('rule');
            $table->date('effective_from');
            $table->date('effective_to')->nullable();
            $table->timestamps();

            $table->index(['agent_id', 'effective_from', 'effective_to']);
        });

        Schema::create('agent_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->foreignUuid('file_id')->constrained('files')->restrictOnDelete();
            $table->string('type', 60); // pan_card, gst_cert, incorporation, bank_cheque, agreement
            $table->string('verification_status', 30)->default('pending'); // pending, verified, rejected
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('agent_user_links', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignUuid('agent_id')->constrained('agents')->cascadeOnDelete();
            $table->string('portal_role', 40)->default('agent_admin');
            $table->timestamps();

            $table->unique(['user_id', 'agent_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('agent_user_links');
        Schema::dropIfExists('agent_documents');
        Schema::dropIfExists('agent_rates');
        Schema::dropIfExists('agents');
    }
};
