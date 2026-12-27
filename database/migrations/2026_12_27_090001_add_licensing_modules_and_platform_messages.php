<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->boolean('is_demo')->default(false)->after('plan');
            $table->string('demo_code', 32)->nullable()->unique()->after('is_demo');
            $table->string('license_key', 64)->nullable()->unique()->after('demo_code');
            $table->json('enabled_modules')->nullable()->after('settings');
            $table->unsignedInteger('max_branches')->default(10)->after('enabled_modules');
            $table->unsignedInteger('max_users')->default(50)->after('max_branches');
            $table->timestamp('license_expires_at')->nullable()->after('trial_ends_at');
        });

        Schema::create('platform_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sender_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('tenant_id')->nullable()->constrained('tenants')->cascadeOnDelete();
            $table->string('subject');
            $table->text('body');
            $table->string('severity', 24)->default('info'); // info, warning, urgent
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'is_read']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('platform_messages');
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn([
                'is_demo',
                'demo_code',
                'license_key',
                'enabled_modules',
                'max_branches',
                'max_users',
                'license_expires_at',
            ]);
        });
    }
};

