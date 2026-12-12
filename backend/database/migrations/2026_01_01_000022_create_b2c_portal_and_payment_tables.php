<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('customer_user_links', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('user_id')->unique();
            $table->uuid('customer_id')->index();
            $table->timestamps();
        });

        Schema::create('payment_sessions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->string('order_ref', 60)->unique();
            $table->uuid('customer_id')->index();
            $table->uuid('booking_id')->index();
            $table->uuid('invoice_id')->nullable()->index();
            $table->decimal('amount', 14, 2);
            $table->string('currency', 3)->default('INR');
            $table->string('provider', 40)->default('razorpay_hosted');
            $table->string('provider_ref', 120)->nullable()->unique();
            $table->string('status', 30)->default('initiated'); // initiated | pending | successful | failed | reversed | refunded
            $table->string('checkout_url', 255);
            $table->uuid('receipt_id')->nullable();
            $table->json('raw_metadata')->nullable();
            $table->timestamps();
        });

        Schema::create('feedback', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->uuid('company_id')->index();
            $table->uuid('booking_id')->index();
            $table->uuid('customer_id')->index();
            $table->integer('rating');
            $table->text('comment')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('feedback');
        Schema::dropIfExists('payment_sessions');
        Schema::dropIfExists('customer_user_links');
    }
};
