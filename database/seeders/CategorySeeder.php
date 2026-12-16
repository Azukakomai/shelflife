<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    /**
     * Seed the product categories.
     */
    public function run(): void
    {
        foreach (['Beverages', 'Snacks', 'Office Supplies'] as $name) {
            Category::query()->firstOrCreate(['name' => $name]);
        }
    }
}
