<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_from_the_dashboard(): void
    {
        $this->get(route('dashboard'))
            ->assertRedirect(route('login'));
    }

    public function test_dashboard_shows_summary_low_stock_items_and_ten_latest_logs(): void
    {
        $this->travelTo('2026-12-16 12:00:00');

        $user = User::factory()->create();

        $plenty = Product::factory()->create(['name' => 'Plenty', 'stock' => 20, 'min_stock' => 5]);
        Product::factory()->create(['name' => 'At Minimum', 'stock' => 5, 'min_stock' => 5]);
        Product::factory()->create(['name' => 'Below Minimum', 'stock' => 1, 'min_stock' => 4]);

        // 12 logs: only the 10 newest should be sent to the dashboard.
        foreach (range(1, 12) as $minutesAgo) {
            StockLog::factory()->for($user)->for($plenty)->create([
                'quantity' => $minutesAgo,
                'stock_after' => 100 + $minutesAgo,
                'created_at' => now()->subMinutes($minutesAgo),
            ]);
        }

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('summary.totalProducts', 3)
                ->where('summary.totalStockUnits', 26)
                ->where('summary.lowStockCount', 2)
                ->has('lowStockProducts', 2)
                ->where('lowStockProducts.0.name', 'Below Minimum')
                ->where('lowStockProducts.1.name', 'At Minimum')
                ->has('recentLogs', 10)
                ->where('recentLogs.0.quantity', 1)
                ->where('recentLogs.9.quantity', 10)
            );
    }
}
