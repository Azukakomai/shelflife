<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'sku' => strtoupper(fake()->unique()->bothify('SKU-####-???')),
            'name' => ucfirst(fake()->words(3, true)),
            'stock' => fake()->numberBetween(0, 200),
            'min_stock' => fake()->numberBetween(3, 20),
            'unit' => fake()->randomElement(['pcs', 'box', 'kg', 'ltr', 'pack']),
            'price' => fake()->randomFloat(2, 1, 500),
            'image_path' => null,
        ];
    }

    /**
     * Indicate that the product is at or below its minimum stock level.
     */
    public function lowStock(int $stock = 2, int $minStock = 5): static
    {
        return $this->state(fn (array $attributes): array => [
            'stock' => $stock,
            'min_stock' => $minStock,
        ]);
    }
}
