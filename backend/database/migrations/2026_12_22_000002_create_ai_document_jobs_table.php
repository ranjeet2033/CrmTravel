<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_document_jobs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignUuid('file_id')->constrained('files')->cascadeOnDelete();
            $table->foreignUuid('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('status', 20)->default('uploaded');
            $table->string('provider', 30)->nullable();
            $table->string('model', 80)->nullable();
            $table->string('doc_type', 40)->nullable();
            $table->longText('extracted_json')->nullable();
            $table->longText('warnings_json')->nullable();
            $table->text('error_message')->nullable();
            $table->foreignUuid('committed_quotation_id')->nullable()->constrained('quotations')->nullOnDelete();
            $table->foreignUuid('committed_package_id')->nullable()->constrained('packages')->nullOnDelete();
            $table->timestamp('processed_at')->nullable();
            $table->timestamp('committed_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status', 'created_at'], 'idx_ai_doc_company_stat_created');
            $table->index(['company_id', 'created_by'], 'idx_ai_doc_company_creator');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_document_jobs');
    }
};
