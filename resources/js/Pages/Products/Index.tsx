import DangerButton from '@/Components/DangerButton';
import Modal from '@/Components/Modal';
import Pagination from '@/Components/Pagination';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductFormSlideOver from '@/Components/ProductFormSlideOver';
import ProductThumbnail from '@/Components/ProductThumbnail';
import SecondaryButton from '@/Components/SecondaryButton';
import StockBadge from '@/Components/StockBadge';
import StockMovementModal from '@/Components/StockMovementModal';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    Category,
    PageProps,
    Paginator,
    Product,
    StockLogType,
} from '@/types';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const selectClass =
    'block w-full rounded-md border-gray-300 py-2 pl-3 pr-8 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

const rowActionClass =
    'rounded-md px-2.5 py-1.5 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-offset-1';

export default function Index({
    products,
    categories,
    filters,
}: PageProps<{
    products: Paginator<Product>;
    categories: Category[];
    filters: { search: string; category: number | null };
}>) {
    const appliedSearch = filters.search ?? '';
    const appliedCategory = filters.category;
    const hasActiveFilters = appliedSearch !== '' || appliedCategory !== null;

    const [search, setSearch] = useState(appliedSearch);

    const [productForm, setProductForm] = useState<{
        open: boolean;
        product: Product | null;
    }>({ open: false, product: null });

    const [movement, setMovement] = useState<{
        product: Product;
        type: StockLogType;
    } | null>(null);

    const [deletingProduct, setDeletingProduct] = useState<Product | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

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

    const closeProductForm = () =>
        setProductForm({ open: false, product: null });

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
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800">
                    Products
                </h2>
            }
        >
            <Head title="Products" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
                    <div className="overflow-hidden rounded-lg bg-white shadow-sm">
                        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                                <div className="relative sm:max-w-xs sm:flex-1">
                                    <svg
                                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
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
                                    className={selectClass + ' sm:w-48'}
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
                            </div>

                            <PrimaryButton
                                type="button"
                                onClick={() =>
                                    setProductForm({
                                        open: true,
                                        product: null,
                                    })
                                }
                                className="shrink-0"
                            >
                                + Add product
                            </PrimaryButton>
                        </div>

                        {products.data.length === 0 ? (
                            <div className="flex flex-col items-center px-6 py-14 text-center">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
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
                                <p className="mt-4 text-sm font-medium text-gray-900">
                                    {hasActiveFilters
                                        ? 'No products match your filters'
                                        : 'No products yet'}
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    {hasActiveFilters
                                        ? 'Try a different search term or category.'
                                        : 'Add your first product to start tracking stock.'}
                                </p>
                                <div className="mt-5">
                                    {hasActiveFilters ? (
                                        <SecondaryButton onClick={clearFilters}>
                                            Clear filters
                                        </SecondaryButton>
                                    ) : (
                                        <PrimaryButton
                                            type="button"
                                            onClick={() =>
                                                setProductForm({
                                                    open: true,
                                                    product: null,
                                                })
                                            }
                                        >
                                            + Add product
                                        </PrimaryButton>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                SKU
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Name
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Category
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Stock
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Unit
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500"
                                            >
                                                Price
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-2.5 text-right text-xs font-semibold uppercase tracking-wider text-gray-500 sm:px-6"
                                            >
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {products.data.map((product) => (
                                            <tr
                                                key={product.id}
                                                className="hover:bg-gray-50/70"
                                            >
                                                <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-medium text-gray-700 sm:px-6">
                                                    {product.sku}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <ProductThumbnail
                                                            name={product.name}
                                                            src={
                                                                product.image_url
                                                            }
                                                            className="h-10 w-10"
                                                        />
                                                        <span className="min-w-[10rem] font-medium text-gray-900">
                                                            {product.name}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                                    {product.category ? (
                                                        product.category.name
                                                    ) : (
                                                        <span className="text-gray-400">
                                                            Uncategorized
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3">
                                                    <StockBadge
                                                        product={product}
                                                    />
                                                    <div className="mt-1 text-xs text-gray-500">
                                                        min.{' '}
                                                        {product.min_stock.toLocaleString()}
                                                    </div>
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-gray-600">
                                                    {product.unit}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-gray-600">
                                                    {product.price ?? (
                                                        <span className="text-gray-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="whitespace-nowrap px-4 py-3 text-right sm:px-6">
                                                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setMovement({
                                                                    product,
                                                                    type: 'in',
                                                                })
                                                            }
                                                            aria-label={`Stock in for ${product.name}`}
                                                            className={
                                                                rowActionClass +
                                                                ' bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-500'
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
                                                            className={
                                                                rowActionClass +
                                                                ' bg-rose-50 text-rose-700 hover:bg-rose-100 focus:ring-rose-500'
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
                                                            className={
                                                                rowActionClass +
                                                                ' text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus:ring-gray-400'
                                                            }
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setDeletingProduct(
                                                                    product,
                                                                )
                                                            }
                                                            aria-label={`Delete ${product.name}`}
                                                            className={
                                                                rowActionClass +
                                                                ' text-red-600 hover:bg-red-50 focus:ring-red-500'
                                                            }
                                                        >
                                                            Delete
                                                        </button>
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
            </div>

            {productForm.open && (
                <ProductFormSlideOver
                    key={productForm.product?.id ?? 'new'}
                    product={productForm.product}
                    categories={categories}
                    onClose={closeProductForm}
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
                    <div className="p-6">
                        <h2 className="text-lg font-semibold text-gray-900">
                            Delete product?
                        </h2>
                        <p className="mt-2 text-sm text-gray-600">
                            Are you sure you want to delete{' '}
                            <span className="font-medium text-gray-900">
                                {deletingProduct.name}
                            </span>{' '}
                            ({deletingProduct.sku})? This cannot be undone.
                            Products that already have stock history cannot be
                            deleted.
                        </p>
                        <div className="mt-6 flex justify-end gap-3">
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
        </AuthenticatedLayout>
    );
}
