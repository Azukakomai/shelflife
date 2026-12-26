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
        Schema::create('units', function (Blueprint $table) {
            $table->id();
            $table->string('name', 20)->unique();
            $table->timestamps();
        });

        $defaults = ['pcs', 'box', 'kg', 'ltr', 'pack'];
        $existing = Schema::hasTable('products')
            ? DB::table('products')->distinct()->pluck('unit')->filter()->all()
            : [];

        $units = collect([...$defaults, ...$existing])
            ->map(fn (string $name): string => mb_strtolower(trim($name)))
            ->filter(fn (string $name): bool => $name !== '' && mb_strlen($name) <= 20)
            ->unique()
            ->values();

        $now = now();

        DB::table('units')->insertOrIgnore(
            $units->map(fn (string $name): array => [
                'name' => $name,
                'created_at' => $now,
                'updated_at' => $now,
            ])->all(),
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('units');
    }
};
