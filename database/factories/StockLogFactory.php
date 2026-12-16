<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<StockLog>
 */
class StockLogFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'user_id' => User::factory(),
            'type' => fake()->randomElement([StockLog::TYPE_IN, StockLog::TYPE_OUT]),
            'quantity' => fake()->numberBetween(1, 20),
            'stock_after' => fake()->numberBetween(0, 500),
            'notes' => fake()->optional()->sentence(),
            'created_at' => now(),
        ];
    }

    /**
     * Indicate that the log records stock coming in.
     */
    public function stockIn(): static
    {
        return $this->state(fn (array $attributes): array => [
            'type' => StockLog::TYPE_IN,
        ]);
    }

    /**
     * Indicate that the log records stock going out.
     */
    public function stockOut(): static
    {
        return $this->state(fn (array $attributes): array => [
            'type' => StockLog::TYPE_OUT,
        ]);
    }
}
