<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('lead_no', 40)->unique();
            $table->string('lead_type', 10)->default('B2C'); // B2B, B2C
            $table->foreignUuid('agent_id')->nullable()->constrained('agents')->nullOnDelete();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->foreignUuid('source_id')->nullable()->constrained('lead_sources')->nullOnDelete();
            $table->string('campaign', 120)->nullable();
            $table->string('contact_name', 180);
            $table->string('mobile', 20);
            $table->string('email', 191)->nullable();
            $table->date('travel_start')->nullable();
            $table->date('travel_end')->nullable();
            $table->unsignedSmallInteger('adults')->default(1);
            $table->unsignedSmallInteger('children')->default(0);
            $table->unsignedSmallInteger('infants')->default(0);
            $table->unsignedSmallInteger('rooms')->nullable();
            $table->string('hotel_category', 60)->nullable();
            $table->string('transport', 80)->nullable();
            $table->decimal('budget', 14, 2)->nullable();
            $table->text('special_requirements')->nullable();
            $table->string('priority', 20)->default('medium'); // low, medium, high, urgent
            $table->string('status', 40)->default('new');
            $table->foreignUuid('owner_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('team', 80)->nullable();
            $table->timestamp('next_followup_at')->nullable();
            $table->text('lost_reason')->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status', 'owner_user_id']);
            $table->index(['mobile']);
            $table->index(['email']);
        });

        Schema::create('lead_destinations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignUuid('destination_id')->constrained('destinations')->restrictOnDelete();
            $table->unsignedSmallInteger('nights')->nullable();
            $table->timestamps();

            $table->unique(['lead_id', 'destination_id']);
        });

        Schema::create('lead_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignUuid('assigned_to')->constrained('users')->restrictOnDelete();
            $table->foreignUuid('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('assigned_at')->useCurrent();
            $table->text('reason')->nullable();
        });

        Schema::create('followups', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignUuid('owner_id')->constrained('users')->restrictOnDelete();
            $table->timestamp('due_at');
            $table->string('channel', 40)->default('phone'); // phone, whatsapp, email, meeting
            $table->text('notes')->nullable();
            $table->text('outcome')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['lead_id', 'due_at', 'completed_at']);
        });

        Schema::create('lead_attachments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignUuid('file_id')->constrained('files')->restrictOnDelete();
            $table->string('category', 60)->default('general');
            $table->timestamps();
        });

        Schema::create('lead_activities', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('lead_id')->constrained('leads')->cascadeOnDelete();
            $table->foreignUuid('actor_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 60);
            $table->text('description');
            $table->json('meta_json')->nullable();
            $table->timestamp('occurred_at')->useCurrent();

            $table->index(['lead_id', 'occurred_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lead_activities');
        Schema::dropIfExists('lead_attachments');
        Schema::dropIfExists('followups');
        Schema::dropIfExists('lead_assignments');
        Schema::dropIfExists('lead_destinations');
        Schema::dropIfExists('leads');
    }
};
