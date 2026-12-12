<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('message_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('channel', 30); // email | whatsapp | sms | push
            $table->string('template_name', 100)->unique();
            $table->string('subject', 200)->nullable();
            $table->text('body');
            $table->string('provider_template_id', 100)->nullable();
            $table->string('status', 20)->default('active'); // active | draft | archived
            $table->timestamps();
        });

        Schema::create('messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('message_id', 60)->unique();
            $table->string('recipient', 160);
            $table->string('channel', 30)->index();
            $table->uuid('template_id')->nullable()->index();
            $table->text('body');
            $table->string('related_type', 60)->nullable()->index();
            $table->uuid('related_id')->nullable()->index();
            $table->timestamp('scheduled_at')->nullable();
            $table->string('provider_id', 120)->nullable();
            $table->string('status', 30)->default('queued')->index(); // queued | scheduled | sent | delivered | failed
            $table->text('error')->nullable();
            $table->integer('attempts')->default(0);
            $table->uuid('created_by')->nullable();
            $table->timestamps();
        });

        Schema::create('integration_events', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('provider', 40)->index();
            $table->string('event_type', 60);
            $table->string('provider_ref', 120)->unique();
            $table->string('payload_hash', 64);
            $table->timestamp('processed_at')->nullable();
            $table->string('status', 30)->default('processed');
            $table->timestamps();
        });

        Schema::table('consents', function (Blueprint $table) {
            $table->boolean('opt_in')->default(true)->after('status');
            $table->string('channel_preference', 30)->nullable()->after('opt_in');
        });
    }

    public function down(): void
    {
        Schema::table('consents', function (Blueprint $table) {
            $table->dropColumn(['opt_in', 'channel_preference']);
        });
        Schema::dropIfExists('integration_events');
        Schema::dropIfExists('messages');
        Schema::dropIfExists('message_templates');
    }
};
