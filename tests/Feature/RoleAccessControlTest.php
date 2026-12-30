<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Unit;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class RoleAccessControlTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_default_to_staff_and_the_seeded_admin_has_the_admin_role(): void
    {
        $staff = User::factory()->create();
        $this->assertSame(User::ROLE_STAFF, $staff->role);

        $this->seed(DatabaseSeeder::class);

        $admin = User::query()->where('email', 'admin@example.com')->sole();
        $this->assertSame(User::ROLE_ADMIN, $admin->role);
        $this->assertTrue($admin->isAdmin());
    }

    public function test_shared_auth_user_includes_the_role(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.role', User::ROLE_ADMIN)
            );
    }

    public function test_staff_can_view_products_and_history_and_record_stock_movements(): void
    {
        $staff = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5]);

        $this->actingAs($staff)
            ->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.role', User::ROLE_STAFF)
            );

        $this->actingAs($staff)
            ->get(route('stock-logs.index'))
            ->assertOk();

        $this->actingAs($staff)
            ->from(route('products.index'))
            ->post(route('products.stock.store', $product), [
                'type' => 'in',
                'quantity' => 2,
            ])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'));

        $this->assertDatabaseHas('products', [
            'id' => $product->id,
            'stock' => 7,
        ]);
    }

    public function test_staff_cannot_delete_products_manage_catalog_options_or_update_price_unit(): void
    {
        $staff = User::factory()->create();
        $product = Product::factory()->create();
        $category = Category::factory()->create();
        $unit = Unit::query()->where('name', 'pcs')->sole();

        $this->actingAs($staff)
            ->delete(route('products.destroy', $product))
            ->assertForbidden();

        $this->actingAs($staff)
            ->post(route('categories.store'), ['name' => 'New Category'])
            ->assertForbidden();

        $this->actingAs($staff)
            ->put(route('categories.update', $category), ['name' => 'Renamed Category'])
            ->assertForbidden();

        $this->actingAs($staff)
            ->delete(route('categories.destroy', $category))
            ->assertForbidden();

        $this->actingAs($staff)
            ->post(route('units.store'), ['name' => 'box'])
            ->assertForbidden();

        $this->actingAs($staff)
            ->put(route('units.update', $unit), ['name' => 'box'])
            ->assertForbidden();

        $this->actingAs($staff)
            ->delete(route('units.destroy', $unit))
            ->assertForbidden();

        $this->actingAs($staff)
            ->put(route('settings.price-unit.update'), ['price_unit' => 'IDR'])
            ->assertForbidden();

        $this->assertDatabaseHas('products', ['id' => $product->id, 'deleted_at' => null]);
        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => $category->name]);
        $this->assertDatabaseHas('units', ['id' => $unit->id, 'name' => 'pcs']);
        $this->assertSame('$', Setting::priceUnit());
    }
}
