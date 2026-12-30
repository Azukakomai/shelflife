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
        Schema::table('products', function (Blueprint $table) {
            $table->softDeletes();
            $table->dropUnique(['sku']);
        });

        $driver = DB::connection()->getDriverName();

        if (in_array($driver, ['sqlite', 'pgsql'], true)) {
            DB::statement('CREATE UNIQUE INDEX products_sku_active_unique ON products (sku) WHERE deleted_at IS NULL');
        } else {
            DB::statement('ALTER TABLE products ADD COLUMN active_sku VARCHAR(50) GENERATED ALWAYS AS (CASE WHEN deleted_at IS NULL THEN sku ELSE NULL END) STORED');
            DB::statement('CREATE UNIQUE INDEX products_sku_active_unique ON products (active_sku)');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        $driver = DB::connection()->getDriverName();

        if (in_array($driver, ['sqlite', 'pgsql'], true)) {
            DB::statement('DROP INDEX IF EXISTS products_sku_active_unique');
        } else {
            DB::statement('DROP INDEX products_sku_active_unique ON products');
            DB::statement('ALTER TABLE products DROP COLUMN active_sku');
        }

        Schema::table('products', function (Blueprint $table) {
            $table->dropColumn('deleted_at');
            $table->unique('sku');
        });
    }
};
