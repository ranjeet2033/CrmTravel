<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('support_tickets', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('ticket_no', 40)->unique();
            $table->string('requester_type', 20); // agent | customer
            $table->uuid('requester_id')->index();
            $table->string('subject', 200);
            $table->string('category', 40)->default('general');
            $table->string('status', 20)->default('open')->index(); // open | in_progress | resolved | closed
            $table->uuid('assigned_to')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('support_ticket_messages', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('ticket_id')->index();
            $table->string('sender_type', 20); // agent | customer | staff
            $table->uuid('sender_id');
            $table->text('body');
            $table->timestamps();

            $table->foreign('ticket_id')->references('id')->on('support_tickets')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('support_ticket_messages');
        Schema::dropIfExists('support_tickets');
    }
};
