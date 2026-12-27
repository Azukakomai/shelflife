<?php

namespace App\Http\Controllers;

use App\Actions\RecordStockMovement;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Models\Product;
use App\Models\StockLog;
use App\Models\Unit;
use App\Support\InventoryCache;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function __construct(
        private readonly InventoryCache $cache,
    ) {}

    /**
     * Display the searchable, category-filterable product catalog.
     */
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'integer', Rule::exists('categories', 'id')],
        ]);

        $search = trim((string) ($filters['search'] ?? ''));
        $categoryId = isset($filters['category']) ? (int) $filters['category'] : null;

        $products = Product::query()
            ->with('category:id,name')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $term = "%{$search}%";

                $query->where(function (Builder $query) use ($term): void {
                    $query->whereLike('sku', $term)
                        ->orWhereLike('name', $term);
                });
            })
            ->when($categoryId, fn (Builder $query, int $categoryId) => $query->where('category_id', $categoryId))
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(12)
            ->withQueryString();

        return Inertia::render('Products/Index', [
            'products' => $products,
            'categories' => $this->cache->categoriesWithCounts(),
            'units' => $this->cache->unitsWithCounts(),
            'filters' => [
                'search' => $search,
                'category' => $categoryId,
            ],
        ]);
    }

    /**
     * Store a newly created product, recording any opening stock as a stock-in log.
     */
    public function store(StoreProductRequest $request, RecordStockMovement $recordStockMovement): RedirectResponse
    {
        $data = $request->validated();
        $openingStock = (int) ($data['opening_stock'] ?? 0);

        $product = DB::transaction(function () use ($request, $data, $openingStock, $recordStockMovement): Product {
            Unit::query()->firstOrCreate(['name' => $data['unit']]);

            $product = Product::create([
                'category_id' => $data['category_id'] ?? null,
                'sku' => $data['sku'],
                'name' => $data['name'],
                'unit' => $data['unit'],
                'min_stock' => $data['min_stock'],
                'price' => $data['price'] ?? null,
                'stock' => 0,
                'image_path' => $request->hasFile('image')
                    ? $request->file('image')->store('products', 'public')
                    : null,
            ]);

            if ($openingStock > 0) {
                $recordStockMovement->handle($product, StockLog::TYPE_IN, $openingStock, $request->user(), 'Opening stock');
            }

            return $product;
        });

        return back()->with('success', "Product \"{$product->name}\" created.");
    }

    /**
     * Update the product details. Stock is never edited here, only through stock movements.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $data = $request->validated();
        $previousImage = $product->image_path;

        $attributes = [
            'category_id' => $data['category_id'] ?? null,
            'sku' => $data['sku'],
            'name' => $data['name'],
            'unit' => $data['unit'],
            'min_stock' => $data['min_stock'],
            'price' => $data['price'] ?? null,
        ];

        if ($request->hasFile('image')) {
            $attributes['image_path'] = $request->file('image')->store('products', 'public');
        } elseif ($request->boolean('remove_image')) {
            $attributes['image_path'] = null;
        }

        $product->update($attributes);

        if (array_key_exists('image_path', $attributes) && $previousImage !== null) {
            Storage::disk('public')->delete($previousImage);
        }

        Unit::query()->firstOrCreate(['name' => $data['unit']]);

        return back()->with('success', "Product \"{$product->name}\" updated.");
    }

    /**
     * Delete a product that has no stock history.
     */
    public function destroy(Product $product): RedirectResponse
    {
        if ($product->stockLogs()->exists()) {
            return back()->with('error', "\"{$product->name}\" has stock history and cannot be deleted.");
        }

        $imagePath = $product->image_path;
        $product->delete();

        if ($imagePath !== null) {
            Storage::disk('public')->delete($imagePath);
        }

        return back()->with('success', "Product \"{$product->name}\" deleted.");
    }
}
