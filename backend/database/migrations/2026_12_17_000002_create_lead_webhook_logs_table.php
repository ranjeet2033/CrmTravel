<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lead_webhook_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('provider', 40); // google_ads, meta, justdial, travel_portal, generic, website
            $table->string('external_lead_id', 120)->nullable();
            $table->foreignUuid('lead_id')->nullable()->constrained('leads')->nullOnDelete();
            $table->string('status', 30); // processed, duplicate, ignored, failed
            $table->unsignedSmallInteger('http_status')->default(200);
            $table->text('error_message')->nullable();
            $table->json('payload')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index(['company_id', 'provider', 'created_at'], 'lead_webhook_logs_company_provider_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_webhook_logs');
    }
};
