<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            if (!Schema::hasColumn('customers', 'dob')) {
                $table->date('dob')->nullable()->after('email');
            }
            if (!Schema::hasColumn('customers', 'marriage_anniversary')) {
                $table->date('marriage_anniversary')->nullable()->after('dob');
            }
        });

        Schema::create('client_groups', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('name', 160);
            $table->text('description')->nullable();
            $table->string('status', 20)->default('active');
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
        });

        Schema::create('client_group_contacts', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->foreignUuid('client_group_id')->constrained('client_groups')->cascadeOnDelete();
            $table->foreignUuid('customer_id')->nullable()->constrained('customers')->nullOnDelete();
            $table->string('name', 180);
            $table->string('email', 191)->nullable();
            $table->string('mobile', 25)->nullable();
            $table->date('dob')->nullable();
            $table->date('marriage_anniversary')->nullable();
            $table->timestamps();

            $table->index(['client_group_id']);
        });

        Schema::create('marketing_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('channel', 20)->default('email'); // email, whatsapp
            $table->string('name', 180);
            $table->string('subject', 240)->nullable();
            $table->longText('body')->nullable();
            $table->json('whatsapp_formats')->nullable(); // [format_1..format_5]
            $table->string('status', 20)->default('active');
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'channel', 'status']);
        });

        Schema::create('marketing_campaigns', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('title', 200);
            $table->string('channel', 20)->default('email'); // email, whatsapp
            $table->string('campaign_type', 30)->default('general'); // general, trip, birthday, anniversary
            $table->foreignUuid('template_id')->nullable()->constrained('marketing_templates')->nullOnDelete();
            $table->foreignUuid('client_group_id')->nullable()->constrained('client_groups')->nullOnDelete();
            $table->string('from_name', 160)->nullable();
            $table->string('from_email', 191)->nullable();
            $table->string('subject', 240)->nullable();
            $table->longText('body')->nullable();
            $table->unsignedInteger('total_recipients')->default(0);
            $table->unsignedInteger('sent_count')->default(0);
            $table->unsignedInteger('failed_count')->default(0);
            $table->unsignedInteger('views_count')->default(0);
            $table->string('status', 20)->default('draft'); // draft, scheduled, sent
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status', 'created_at']);
        });

        Schema::create('marketing_campaign_recipients', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('campaign_id')->constrained('marketing_campaigns')->cascadeOnDelete();
            $table->foreignUuid('contact_id')->nullable()->constrained('client_group_contacts')->nullOnDelete();
            $table->string('name', 180);
            $table->string('recipient', 191);
            $table->string('status', 20)->default('sent'); // pending, sent, failed
            $table->text('error_message')->nullable();
            $table->timestamp('viewed_at')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['campaign_id', 'status']);
        });

        Schema::create('marketing_landing_pages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('company_id')->constrained('companies')->restrictOnDelete();
            $table->string('name', 180);
            $table->string('slug', 160)->unique();
            $table->string('banner_heading', 240);
            $table->string('banner_subheading', 240)->nullable();
            $table->string('main_heading', 240)->nullable();
            $table->text('description')->nullable();
            $table->string('cta_text', 80)->default('Enquire Now');
            $table->json('package_ids')->nullable();
            $table->string('status', 20)->default('active'); // active, draft
            $table->unsignedInteger('views_count')->default(0);
            $table->unsignedInteger('leads_count')->default(0);
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['company_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('marketing_landing_pages');
        Schema::dropIfExists('marketing_campaign_recipients');
        Schema::dropIfExists('marketing_campaigns');
        Schema::dropIfExists('marketing_templates');
        Schema::dropIfExists('client_group_contacts');
        Schema::dropIfExists('client_groups');

        Schema::table('customers', function (Blueprint $table) {
            $cols = array_filter(['dob', 'marriage_anniversary'], fn ($c) => Schema::hasColumn('customers', $c));
            if ($cols) {
                $table->dropColumn($cols);
            }
        });
    }
};
