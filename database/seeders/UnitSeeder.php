<?php

namespace Database\Seeders;

use App\Models\Unit;
use Illuminate\Database\Seeder;

class UnitSeeder extends Seeder
{
    /**
     * Seed the default product units.
     */
    public function run(): void
    {
        foreach (Unit::DEFAULTS as $name) {
            Unit::query()->firstOrCreate(['name' => $name]);
        }
    }
}
