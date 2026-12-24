<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('requests_to_help', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('inc_id')->constrained('incidents')->cascadeOnDelete();
            $table->string('status')->default('pending'); // pending, accepted, rejected, completed
            $table->timestamps();

            $table->unique(['user_id', 'inc_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('requests_to_help');
    }
};