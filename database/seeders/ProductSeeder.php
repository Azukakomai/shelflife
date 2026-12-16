<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Seed the sample product catalog. Stock starts at zero and is built up by the stock log seeder.
     */
    public function run(): void
    {
        $categories = Category::query()->pluck('id', 'name');

        $products = [
            ['category' => 'Beverages', 'sku' => 'BEV-001', 'name' => 'Espresso Beans 1kg', 'unit' => 'kg', 'min_stock' => 5, 'price' => 18.50],
            ['category' => 'Beverages', 'sku' => 'BEV-002', 'name' => 'Oat Milk 1L', 'unit' => 'ltr', 'min_stock' => 10, 'price' => 2.40],
            ['category' => 'Beverages', 'sku' => 'BEV-003', 'name' => 'Green Tea Box (50 bags)', 'unit' => 'box', 'min_stock' => 4, 'price' => 6.75],
            ['category' => 'Beverages', 'sku' => 'BEV-004', 'name' => 'Sparkling Water 500ml', 'unit' => 'pack', 'min_stock' => 12, 'price' => 3.20],
            ['category' => 'Beverages', 'sku' => 'BEV-005', 'name' => 'House Blend Coffee 250g', 'unit' => 'pcs', 'min_stock' => 8, 'price' => 5.90],
            ['category' => 'Snacks', 'sku' => 'SNK-001', 'name' => 'Dark Chocolate Bar 100g', 'unit' => 'pcs', 'min_stock' => 15, 'price' => 1.80],
            ['category' => 'Snacks', 'sku' => 'SNK-002', 'name' => 'Mixed Nuts 200g', 'unit' => 'pack', 'min_stock' => 10, 'price' => 3.60],
            ['category' => 'Snacks', 'sku' => 'SNK-003', 'name' => 'Butter Cookies 300g', 'unit' => 'box', 'min_stock' => 6, 'price' => 4.25],
            ['category' => 'Snacks', 'sku' => 'SNK-004', 'name' => 'Granola Bars (12 pack)', 'unit' => 'box', 'min_stock' => 5, 'price' => 7.40],
            ['category' => 'Snacks', 'sku' => 'SNK-005', 'name' => 'Dried Mango 150g', 'unit' => 'pack', 'min_stock' => 8, 'price' => 2.95],
            ['category' => 'Office Supplies', 'sku' => 'OFF-001', 'name' => 'A4 Copy Paper (500 sheets)', 'unit' => 'pack', 'min_stock' => 10, 'price' => 4.50],
            ['category' => 'Office Supplies', 'sku' => 'OFF-002', 'name' => 'Ballpoint Pens, Blue (10 pack)', 'unit' => 'pack', 'min_stock' => 6, 'price' => 2.10],
            ['category' => 'Office Supplies', 'sku' => 'OFF-003', 'name' => 'Sticky Notes 76 x 76 mm', 'unit' => 'pack', 'min_stock' => 12, 'price' => 1.15],
            ['category' => 'Office Supplies', 'sku' => 'OFF-004', 'name' => 'Stapler 24/6', 'unit' => 'pcs', 'min_stock' => 3, 'price' => 6.80],
            ['category' => 'Office Supplies', 'sku' => 'OFF-005', 'name' => 'Shipping Labels (100 sheets)', 'unit' => 'pack', 'min_stock' => 5, 'price' => 8.90],
        ];

        foreach ($products as $product) {
            Product::query()->updateOrCreate(
                ['sku' => $product['sku']],
                [
                    'category_id' => $categories[$product['category']] ?? null,
                    'name' => $product['name'],
                    'unit' => $product['unit'],
                    'min_stock' => $product['min_stock'],
                    'price' => $product['price'],
                ],
            );
        }
    }
}
