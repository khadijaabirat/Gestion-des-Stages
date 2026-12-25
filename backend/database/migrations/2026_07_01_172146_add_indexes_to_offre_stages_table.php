<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // The in-memory test database uses LIKE and has no MySQL FULLTEXT index.
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        Schema::table('offre_stages', function (Blueprint $table) {
            $table->fullText(['titre', 'description'], 'offres_search_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        Schema::table('offre_stages', function (Blueprint $table) {
            $table->dropIndex('offres_search_index');
        });
    }
};
