import DangerButton from '@/Components/DangerButton';
import ManageCatalogOptionSlideOver from '@/Components/ManageCatalogOptionSlideOver';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';
import ProductFormSlideOver from '@/Components/ProductFormSlideOver';
import ProductThumbnail from '@/Components/ProductThumbnail';
import SecondaryButton from '@/Components/SecondaryButton';
import StockBadge from '@/Components/StockBadge';
import StockMovementModal from '@/Components/StockMovementModal';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatPrice } from '@/lib/format';
import {
    Category,
    PageProps,
    Paginator,
    PriceUnit,
    Product,
    StockLogType,
    Unit,
} from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const selectClass = 'select-field block w-full';

const rowPillClass =
    'inline-flex items-center justify-center rounded-lg px-2.5 py-1 text-[11px] font-bold transition focus:outline-none focus:ring-2 focus:ring-offset-1';

export default function Index({
    products,
    categories,
    units,
    filters,
}: PageProps<{
    products: Paginator<Product>;
    categories: Category[];
    units: Unit[];
    filters: { search: string; category: number | null };
}>) {
    const { priceUnit, auth } = usePage().props;
    const isAdmin = auth.user.role === 'admin';
    const appliedSearch = filters.search ?? '';
    const appliedCategory = filters.category;
    const hasActiveFilters = appliedSearch !== '' || appliedCategory !== null;

    const [search, setSearch] = useState(appliedSearch);

    const [productForm, setProductForm] = useState<{
        open: boolean;
        product: Product | null;
    }>({ open: false, product: null });

    const [manageCategoriesOpen, setManageCategoriesOpen] = useState(false);
    const [manageUnitsOpen, setManageUnitsOpen] = useState(false);
    const [updatingPriceUnit, setUpdatingPriceUnit] = useState(false);

    const [movement, setMovement] = useState<{
        product: Product;
        type: StockLogType;
    } | null>(null);

    const [deletingProduct, setDeletingProduct] = useState<Product | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const activeEditingProduct =
        productForm.product !== null
            ? (products.data.find(
                  (item) => item.id === productForm.product?.id,
              ) ?? productForm.product)
            : null;

    // Keep the input in sync when the applied filters change (back/forward, reset).
    useEffect(() => {
        setSearch(appliedSearch);
    }, [appliedSearch]);

    const navigate = (nextSearch: string, nextCategory: string) => {
        const query: Record<string, string> = {};
        const trimmedSearch = nextSearch.trim();

        if (trimmedSearch !== '') {
            query.search = trimmedSearch;
        }

        if (nextCategory !== '') {
            query.category = nextCategory;
        }

        router.get(route('products.index'), query, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    };

    const appliedCategoryValue =
        appliedCategory !== null ? String(appliedCategory) : '';

    // Debounced search: push the term to the URL once typing pauses.
    useEffect(() => {
        if (search === appliedSearch) {
            return;
        }

        const timeout = window.setTimeout(() => {
            navigate(search, appliedCategoryValue);
        }, 300);

        return () => window.clearTimeout(timeout);
    }, [search, appliedSearch, appliedCategoryValue]);

    const onCategoryChange = (value: string) => {
        navigate(search, value);
    };

    const clearFilters = () => {
        setSearch('');
        router.get(route('products.index'), {}, {
            preserveScroll: true,
            replace: true,
        });
    };

    const openCreateForm = () =>
        setProductForm({ open: true, product: null });

    const closeProductForm = () =>
        setProductForm({ open: false, product: null });

    const updatePriceUnit = (nextPriceUnit: PriceUnit) => {
        if (nextPriceUnit === priceUnit || updatingPriceUnit) {
            return;
        }

        router.put(
            route('settings.price-unit.update'),
            { price_unit: nextPriceUnit },
            {
                preserveScroll: true,
                onStart: () => setUpdatingPriceUnit(true),
                onFinish: () => setUpdatingPriceUnit(false),
            },
        );
    };

    const confirmDelete = () => {
        if (!deletingProduct) {
            return;
        }

        router.delete(route('products.destroy', deletingProduct.id), {
            preserveScroll: true,
            onStart: () => setDeleting(true),
            onFinish: () => {
                setDeleting(false);
                setDeletingProduct(null);
            },
        });
    };

    return (
        <AuthenticatedLayout>
            <Head title="Products" />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="page-title">Products</h1>
                        <p className="page-subtitle">
                            Manage your catalog, stock levels and pricing.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                        {isAdmin && (
                            <div
                                role="group"
                                aria-label="Price unit"
                                className="inline-flex items-center rounded-lg bg-white/95 p-0.5 shadow-argon"
                            >
                                <span className="pl-2.5 pr-1.5 text-[11px] font-bold text-argon-muted">
                                    Price unit
                                </span>
                                {(['$', 'IDR'] as const).map((unitOption) => {
                                    const active = priceUnit === unitOption;

                                    return (
                                        <button
                                            key={unitOption}
                                            type="button"
                                            onClick={() =>
                                                updatePriceUnit(unitOption)
                                            }
                                            disabled={
                                                updatingPriceUnit || active
                                            }
                                            aria-pressed={active}
                                            className={
                                                'rounded-md px-2.5 py-1 text-xs font-bold transition focus:outline-none focus:ring-2 focus:ring-argon-info ' +
                                                (active
                                                    ? 'bg-argon-primary text-white shadow-sm'
                                                    : 'text-argon-text hover:bg-canvas hover:text-ink')
                                            }
                                        >
                                            {unitOption}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {isAdmin && (
                            <button
                                type="button"
                                onClick={() =>
                                    setManageCategoriesOpen(true)
                                }
                                className="banner-ghost-pill"
                            >
                                Categories
                            </button>
                        )}

                        {isAdmin && (
                            <button
                                type="button"
                                onClick={() => setManageUnitsOpen(true)}
                                className="banner-ghost-pill"
                            >
                                Units
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={openCreateForm}
                            className="banner-pill"
                        >
                            <svg
                                className="h-3.5 w-3.5 text-argon-primary"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path d="M10.75 4.75a.75.75 0 00-1.5 0v4.5h-4.5a.75.75 0 000 1.5h4.5v4.5a.75.75 0 001.5 0v-4.5h4.5a.75.75 0 000-1.5h-4.5v-4.5z" />
                            </svg>
                            Add product
                        </button>
                    </div>
                </div>

                <div className="panel overflow-hidden">
                    <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:px-5">
                        <div className="relative min-w-0 flex-1 sm:max-w-xs">
                            <svg
                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                aria-hidden="true"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                                    clipRule="evenodd"
                                />
                            </svg>
                            <TextInput
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by SKU or name…"
                                aria-label="Search products"
                                className="block w-full pl-9"
                            />
                        </div>

                        <select
                            value={appliedCategoryValue}
                            onChange={(event) =>
                                onCategoryChange(event.target.value)
                            }
                            aria-label="Filter by category"
                            className={selectClass + ' sm:w-44'}
                        >
                            <option value="">All categories</option>
                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={String(category.id)}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="ghost-pill self-start !px-3 !py-1.5 sm:self-auto"
                            >
                                Clear filters
                            </button>
                        )}

                        <span className="hidden text-xs text-gray-400 sm:ms-auto sm:block">
                            {products.total}{' '}
                            {products.total === 1 ? 'product' : 'products'}
                        </span>
                    </div>

                    {products.data.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-12 text-center">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
                                <svg
                                    className="h-6 w-6"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
                                    />
                                </svg>
                            </span>
                            <p className="mt-3 text-sm font-medium text-ink">
                                {hasActiveFilters
                                    ? 'No products match your filters'
                                    : 'No products yet'}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                                {hasActiveFilters
                                    ? 'Try a different search term or category.'
                                    : 'Add your first product to start tracking stock.'}
                            </p>
                            <div className="mt-4">
                                {hasActiveFilters ? (
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="ghost-pill"
                                    >
                                        Clear filters
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={openCreateForm}
                                        className="action-pill"
                                    >
                                        Add product
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="border-b border-line bg-canvas/60">
                                        <th scope="col" className="th">
                                            SKU
                                        </th>
                                        <th scope="col" className="th">
                                            Name
                                        </th>
                                        <th scope="col" className="th">
                                            Category
                                        </th>
                                        <th scope="col" className="th">
                                            Stock
                                        </th>
                                        <th
                                            scope="col"
                                            className="th text-right"
                                        >
                                            Price
                                        </th>
                                        <th
                                            scope="col"
                                            className="th text-right"
                                        >
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line/70">
                                    {products.data.map((product) => (
                                        <tr
                                            key={product.id}
                                            className="transition hover:bg-canvas/50"
                                        >
                                            <td className="td whitespace-nowrap font-mono text-xs text-gray-400">
                                                {product.sku}
                                            </td>
                                            <td className="td">
                                                <div className="flex items-center gap-3">
                                                    <ProductThumbnail
                                                        name={product.name}
                                                        src={product.image_url}
                                                        className="h-9 w-9"
                                                    />
                                                    <span className="min-w-[7rem] text-[13px] font-medium text-ink">
                                                        {product.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="td whitespace-nowrap text-[13px]">
                                                {product.category ? (
                                                    product.category.name
                                                ) : (
                                                    <span className="text-gray-400">
                                                        Uncategorized
                                                    </span>
                                                )}
                                            </td>
                                            <td className="td whitespace-nowrap">
                                                <StockBadge
                                                    product={product}
                                                />
                                                <div className="mt-1 text-[11px] text-gray-400">
                                                    min.{' '}
                                                    {product.min_stock.toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="td whitespace-nowrap text-right tabular-nums">
                                                {product.price !== null ? (
                                                    formatPrice(
                                                        product.price,
                                                        priceUnit,
                                                    )
                                                ) : (
                                                    <span className="text-gray-300">
                                                        —
                                                    </span>
                                                )}
                                            </td>
                                            <td className="td whitespace-nowrap text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setMovement({
                                                                product,
                                                                type: 'in',
                                                            })
                                                        }
                                                        aria-label={`Stock in for ${product.name}`}
                                                        title="Stock In"
                                                        className={
                                                            rowPillClass +
                                                            ' bg-[#b0eed3]/70 text-[#1aae6f] hover:bg-[#b0eed3] focus:ring-argon-success'
                                                        }
                                                    >
                                                        + Stock In
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setMovement({
                                                                product,
                                                                type: 'out',
                                                            })
                                                        }
                                                        aria-label={`Stock out for ${product.name}`}
                                                        title="Stock Out"
                                                        className={
                                                            rowPillClass +
                                                            ' bg-[#fdd1da]/75 text-[#f80031] hover:bg-[#fdd1da] focus:ring-argon-error'
                                                        }
                                                    >
                                                        − Stock Out
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setProductForm({
                                                                open: true,
                                                                product,
                                                            })
                                                        }
                                                        aria-label={`Edit ${product.name}`}
                                                        title="Edit product"
                                                        className="icon-button !h-7 !w-7 !shadow-none"
                                                    >
                                                        <svg
                                                            className="h-3.5 w-3.5"
                                                            viewBox="0 0 20 20"
                                                            fill="currentColor"
                                                            aria-hidden="true"
                                                        >
                                                            <path d="M2.695 14.763l-1.262 3.154a.5.5 0 00.65.65l3.155-1.262a4 4 0 001.343-.885L17.5 5.5a2.121 2.121 0 00-3-3L3.58 13.42a4 4 0 00-.885 1.343z" />
                                                        </svg>
                                                    </button>
                                                    {isAdmin && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setDeletingProduct(
                                                                    product,
                                                                )
                                                            }
                                                            aria-label={`Delete ${product.name}`}
                                                            title="Delete product"
                                                            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-argon-error shadow-none transition hover:border-argon-error/30 hover:bg-[#fdd1da]/40 focus:outline-none focus:ring-2 focus:ring-argon-error focus:ring-offset-1"
                                                        >
                                                            <svg
                                                                className="h-3.5 w-3.5"
                                                                viewBox="0 0 20 20"
                                                                fill="currentColor"
                                                                aria-hidden="true"
                                                            >
                                                                <path
                                                                    fillRule="evenodd"
                                                                    d="M8.75 1A2.75 2.75 0 006 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 10.23 1.482l.149-.022.841 10.518A2.75 2.75 0 007.596 19h4.807a2.75 2.75 0 002.742-2.53l.841-10.52.149.023a.75.75 0 00.23-1.482A41.03 41.03 0 0014 4.193V3.75A2.75 2.75 0 0011.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 00-1.5.06l.3 7.5a.75.75 0 101.5-.06l-.3-7.5zm4.34.06a.75.75 0 10-1.5-.06l-.3 7.5a.75.75 0 101.5.06l.3-7.5z"
                                                                    clipRule="evenodd"
                                                                />
                                                            </svg>
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <Pagination paginator={products} noun="products" />
                </div>
            </div>

            {productForm.open && (
                <ProductFormSlideOver
                    key={productForm.product?.id ?? 'new'}
                    product={activeEditingProduct}
                    categories={categories}
                    units={units}
                    onManageCategories={
                        isAdmin
                            ? () => setManageCategoriesOpen(true)
                            : undefined
                    }
                    onManageUnits={
                        isAdmin ? () => setManageUnitsOpen(true) : undefined
                    }
                    onClose={closeProductForm}
                />
            )}

            {isAdmin && manageCategoriesOpen && (
                <ManageCatalogOptionSlideOver
                    title="Manage categories"
                    singularLabel="category"
                    pluralLabel="categories"
                    helperText="Add, rename, or remove product categories. Deleting a category leaves its products uncategorized."
                    placeholder="e.g. Beverages"
                    items={categories}
                    maxLength={255}
                    allowDeleteWhenUsed
                    storeUrl={route('categories.store')}
                    updateUrl={(id) => route('categories.update', id)}
                    destroyUrl={(id) => route('categories.destroy', id)}
                    onClose={() => setManageCategoriesOpen(false)}
                />
            )}

            {isAdmin && manageUnitsOpen && (
                <ManageCatalogOptionSlideOver
                    title="Manage units"
                    singularLabel="unit"
                    pluralLabel="units"
                    helperText="Add, rename, or remove measurement units. Renaming a unit updates every product that uses it."
                    placeholder="e.g. pcs, box, kg"
                    items={units}
                    maxLength={20}
                    lowercase
                    storeUrl={route('units.store')}
                    updateUrl={(id) => route('units.update', id)}
                    destroyUrl={(id) => route('units.destroy', id)}
                    onClose={() => setManageUnitsOpen(false)}
                />
            )}

            {movement && (
                <StockMovementModal
                    key={`${movement.product.id}-${movement.type}`}
                    product={movement.product}
                    type={movement.type}
                    onClose={() => setMovement(null)}
                />
            )}

            {isAdmin && (
                <Modal
                    show={deletingProduct !== null}
                    maxWidth="md"
                    onClose={() => {
                        if (!deleting) {
                            setDeletingProduct(null);
                        }
                    }}
                >
                    {deletingProduct && (
                    <div className="p-5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                            <svg
                                className="h-[18px] w-[18px]"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={1.8}
                                aria-hidden="true"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                                />
                            </svg>
                        </span>
                        <h2 className="mt-3 text-base font-semibold text-ink">
                            Delete product?
                        </h2>
                        <p className="mt-1.5 text-[13px] leading-5 text-gray-500">
                            Are you sure you want to delete{' '}
                            <span className="font-medium text-ink">
                                {deletingProduct.name}
                            </span>{' '}
                            ({deletingProduct.sku})? This cannot be undone.
                            Products that already have stock history cannot be
                            deleted.
                        </p>
                            <div className="mt-5 flex justify-end gap-2">
                                <SecondaryButton
                                    onClick={() => setDeletingProduct(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </SecondaryButton>
                                <DangerButton
                                    onClick={confirmDelete}
                                    disabled={deleting}
                                >
                                    {deleting ? 'Deleting…' : 'Delete product'}
                                </DangerButton>
                            </div>
                        </div>
                    )}
                </Modal>
            )}
        </AuthenticatedLayout>
    );
}
