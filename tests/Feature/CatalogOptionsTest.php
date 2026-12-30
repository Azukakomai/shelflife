<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Models\Setting;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogOptionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_cannot_manage_categories_units_or_price_unit(): void
    {
        $category = Category::factory()->create();
        $unit = Unit::factory()->create();

        $this->post(route('categories.store'), ['name' => 'Test'])->assertRedirect(route('login'));
        $this->put(route('categories.update', $category), ['name' => 'Updated'])->assertRedirect(route('login'));
        $this->delete(route('categories.destroy', $category))->assertRedirect(route('login'));

        $this->post(route('units.store'), ['name' => 'bag'])->assertRedirect(route('login'));
        $this->put(route('units.update', $unit), ['name' => 'ctn'])->assertRedirect(route('login'));
        $this->delete(route('units.destroy', $unit))->assertRedirect(route('login'));

        $this->put(route('settings.price-unit.update'), ['price_unit' => 'IDR'])->assertRedirect(route('login'));
    }

    public function test_category_can_be_created_updated_and_deleted(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('categories.store'), ['name' => '  Frozen Goods  '])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Category "Frozen Goods" created.');

        $category = Category::query()->where('name', 'Frozen Goods')->sole();
        $product = Product::factory()->for($category)->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->put(route('categories.update', $category), ['name' => 'Cold Storage'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Category "Cold Storage" updated.');

        $this->assertSame('Cold Storage', $category->fresh()->name);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('categories.destroy', $category))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Category "Cold Storage" deleted.');

        $this->assertModelMissing($category);
        $this->assertNull($product->fresh()->category_id);
    }

    public function test_category_validation_rejects_empty_and_duplicate_names(): void
    {
        $user = User::factory()->admin()->create();
        Category::factory()->create(['name' => 'Beverages']);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('categories.store'), ['name' => ''])
            ->assertSessionHasErrors(['name'])
            ->assertRedirect(route('products.index'));

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('categories.store'), ['name' => 'Beverages'])
            ->assertSessionHasErrors(['name'])
            ->assertRedirect(route('products.index'));
    }

    public function test_unit_can_be_created_and_renamed_across_products(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('units.store'), ['name' => '  DOZEN  '])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Unit "dozen" created.');

        $unit = Unit::query()->where('name', 'dozen')->sole();
        $product = Product::factory()->create(['unit' => 'dozen']);
        $untouchedProduct = Product::factory()->create(['unit' => 'pcs']);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->put(route('units.update', $unit), ['name' => '  DZ  '])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Unit "dz" updated.');

        $this->assertSame('dz', $unit->fresh()->name);
        $this->assertSame('dz', $product->fresh()->unit);
        $this->assertSame('pcs', $untouchedProduct->fresh()->unit);
    }

    public function test_unit_validation_rejects_invalid_and_duplicate_names(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('units.store'), ['name' => ''])
            ->assertSessionHasErrors(['name'])
            ->assertRedirect(route('products.index'));

        $this->actingAs($user)
            ->from(route('products.index'))
            ->post(route('units.store'), ['name' => 'pcs'])
            ->assertSessionHasErrors(['name'])
            ->assertRedirect(route('products.index'));
    }

    public function test_unit_in_use_cannot_be_deleted_and_unused_unit_can_be_deleted(): void
    {
        $user = User::factory()->admin()->create();
        $usedUnit = Unit::factory()->create(['name' => 'bottle']);
        $unusedUnit = Unit::factory()->create(['name' => 'crate']);

        Product::factory()->create(['unit' => 'bottle']);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('units.destroy', $usedUnit))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('error', '"bottle" is used by products and cannot be deleted.');

        $this->assertModelExists($usedUnit);

        $this->actingAs($user)
            ->from(route('products.index'))
            ->delete(route('units.destroy', $unusedUnit))
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Unit "crate" deleted.');

        $this->assertModelMissing($unusedUnit);
    }

    public function test_price_unit_can_be_updated_and_shared_across_pages(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->get(route('products.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Products/Index')
                ->where('priceUnit', '$')
                ->has('units', 5)
            );

        $this->actingAs($user)
            ->from(route('products.index'))
            ->put(route('settings.price-unit.update'), ['price_unit' => 'idr'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Price unit updated to IDR.');

        $this->assertSame('IDR', Setting::priceUnit());

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard')
                ->where('priceUnit', 'IDR')
            );

        $this->actingAs($user)
            ->from(route('products.index'))
            ->put(route('settings.price-unit.update'), ['price_unit' => '$'])
            ->assertSessionHasNoErrors()
            ->assertRedirect(route('products.index'))
            ->assertSessionHas('success', 'Price unit updated to $.');

        $this->assertSame('$', Setting::priceUnit());
    }

    public function test_price_unit_rejects_unsupported_currencies(): void
    {
        $user = User::factory()->admin()->create();

        $this->actingAs($user)
            ->from(route('products.index'))
            ->put(route('settings.price-unit.update'), ['price_unit' => 'EUR'])
            ->assertSessionHasErrors(['price_unit'])
            ->assertRedirect(route('products.index'));

        $this->assertSame('$', Setting::priceUnit());
    }
}
