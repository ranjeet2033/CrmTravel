<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ai_usage_logs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->cascadeOnDelete();
            $table->foreignUuid('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('feature', 40);
            $table->string('provider', 30);
            $table->string('model', 80)->nullable();
            $table->unsignedInteger('input_tokens')->default(0);
            $table->unsignedInteger('output_tokens')->default(0);
            $table->unsignedInteger('total_tokens')->default(0);
            $table->decimal('estimated_cost_usd', 10, 6)->nullable();
            $table->unsignedInteger('latency_ms')->default(0);
            $table->string('status', 20);
            $table->string('error_code', 50)->nullable();
            $table->text('metadata_json')->nullable();
            $table->timestamps();

            $table->index(['company_id', 'created_at'], 'idx_ai_usage_company_created');
            $table->index(['company_id', 'feature', 'status'], 'idx_ai_usage_company_feat_stat');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_usage_logs');
    }
};
