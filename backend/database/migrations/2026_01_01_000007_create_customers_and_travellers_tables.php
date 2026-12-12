<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('customers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('customer_code', 40)->unique();
            $table->string('name', 180);
            $table->string('mobile', 20);
            $table->string('email', 191)->nullable();
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('state', 100)->nullable();
            $table->string('pin', 10)->nullable();
            $table->string('gstin', 15)->nullable();
            $table->string('pan', 10)->nullable();
            $table->string('communication_channel', 30)->default('whatsapp'); // whatsapp, email, sms, phone
            $table->string('status', 20)->default('active'); // active, inactive
            $table->text('notes')->nullable();
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
            $table->index(['mobile']);
        });

        Schema::create('travellers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->string('full_name', 180);
            $table->date('dob')->nullable();
            $table->string('nationality', 80)->default('Indian');
            $table->text('document_ref')->nullable(); // Laravel encrypted cast at rest
            $table->date('document_expiry')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('customer_documents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignUuid('file_id')->constrained('files')->restrictOnDelete();
            $table->string('type', 60); // passport, visa, pan, aadhaar, other
            $table->date('expiry')->nullable();
            $table->json('access_metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('consents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('subject_type', 40); // customer, traveller, agent
            $table->uuid('subject_id');
            $table->string('channel', 40); // whatsapp, email, sms, voice
            $table->string('purpose', 100); // marketing, transactional, data_processing
            $table->string('status', 20)->default('granted'); // granted, revoked
            $table->string('source', 80); // web_form, whatsapp_optin, crm_agent, portal
            $table->timestamp('captured_at');
            $table->timestamps();

            $table->index(['subject_type', 'subject_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consents');
        Schema::dropIfExists('customer_documents');
        Schema::dropIfExists('travellers');
        Schema::dropIfExists('customers');
    }
};
