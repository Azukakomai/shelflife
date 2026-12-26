import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductThumbnail from '@/Components/ProductThumbnail';
import SecondaryButton from '@/Components/SecondaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { Category, Product, Unit } from '@/types';
import { useForm, usePage } from '@inertiajs/react';
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';

const selectClass = 'select-field mt-1 block w-full';

export default function ProductFormSlideOver({
    product,
    categories,
    units,
    onManageCategories,
    onManageUnits,
    onClose,
}: {
    product: Product | null;
    categories: Category[];
    units: Unit[];
    onManageCategories?: () => void;
    onManageUnits?: () => void;
    onClose: () => void;
}) {
    const { priceUnit } = usePage().props;
    const isEdit = product !== null;
    const defaultUnit =
        product?.unit ??
        units.find((unit) => unit.name === 'pcs')?.name ??
        units[0]?.name ??
        'pcs';

    const unitOptions = Array.from(
        new Set([
            ...units.map((unit) => unit.name),
            ...(product?.unit ? [product.unit] : []),
        ]),
    );

    const form = useForm({
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        category_id:
            product?.category_id != null ? String(product.category_id) : '',
        unit: defaultUnit,
        min_stock: product ? String(product.min_stock) : '5',
        price: product?.price ?? '',
        opening_stock: '',
        image: null as File | null,
        remove_image: false,
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const previousProductUnit = useRef(product?.unit);

    useEffect(() => {
        if (
            product &&
            previousProductUnit.current !== undefined &&
            product.unit !== previousProductUnit.current
        ) {
            form.setData('unit', product.unit);
        }

        previousProductUnit.current = product?.unit;
    }, [product?.unit]);

    useEffect(() => {
        if (
            form.data.category_id !== '' &&
            !categories.some(
                (category) => String(category.id) === form.data.category_id,
            )
        ) {
            form.setData('category_id', '');
        }
    }, [categories, form.data.category_id]);

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    const currentImageUrl =
        previewUrl ??
        (product?.image_url && !form.data.remove_image
            ? product.image_url
            : null);

    const onImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;

        form.setData((data) => ({
            ...data,
            image: file,
            remove_image: false,
        }));
        form.clearErrors('image');
        setPreviewUrl(file ? URL.createObjectURL(file) : null);
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => onClose(),
        };

        if (product) {
            form.transform((data) => ({
                ...data,
                remove_image: data.remove_image ? '1' : '0',
                _method: 'put',
            }));
            form.post(route('products.update', product.id), options);
        } else {
            form.transform((data) => data);
            form.post(route('products.store'), options);
        }
    };

    return (
        <SlideOver
            show
            title={isEdit ? 'Edit product' : 'Add product'}
            onClose={onClose}
        >
            <form onSubmit={submit} className="flex min-h-full flex-col">
                <div className="flex-1 space-y-4 px-5 py-5">
                    <div>
                        <InputLabel htmlFor="product-image" value="Thumbnail" />
                        <div className="mt-2 flex items-start gap-4">
                            <ProductThumbnail
                                name={form.data.name || 'Product'}
                                src={currentImageUrl}
                                className="h-20 w-20"
                            />
                            <div className="min-w-0 flex-1">
                                <input
                                    id="product-image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={onImageChange}
                                    className="block w-full text-[13px] text-gray-500 file:me-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-brand-700 hover:file:bg-brand-100"
                                />
                                <p className="mt-1.5 text-xs text-gray-500">
                                    JPG, PNG or WebP, up to 2 MB.
                                </p>
                                {isEdit && product.image_url && (
                                    <label className="mt-2 inline-flex items-center gap-2 text-[13px] text-gray-600">
                                        <Checkbox
                                            checked={form.data.remove_image}
                                            disabled={form.data.image !== null}
                                            onChange={(event) =>
                                                form.setData(
                                                    'remove_image',
                                                    event.target.checked,
                                                )
                                            }
                                        />
                                        Remove current image
                                    </label>
                                )}
                                <InputError
                                    message={form.errors.image}
                                    className="mt-1.5"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="product-sku" value="SKU" />
                            <TextInput
                                id="product-sku"
                                className="mt-1 block w-full uppercase"
                                value={form.data.sku}
                                onChange={(event) =>
                                    form.setData('sku', event.target.value)
                                }
                                maxLength={50}
                                placeholder="e.g. BEV-006"
                                autoFocus
                                required
                            />
                            <InputError
                                message={form.errors.sku}
                                className="mt-1.5"
                            />
                        </div>

                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <InputLabel
                                    htmlFor="product-category"
                                    value="Category"
                                />
                                {onManageCategories && (
                                    <button
                                        type="button"
                                        onClick={onManageCategories}
                                        className="text-[11px] font-medium text-brand-600 hover:text-brand-700 focus:outline-none focus:underline"
                                    >
                                        Edit categories
                                    </button>
                                )}
                            </div>
                            <select
                                id="product-category"
                                className={selectClass}
                                value={form.data.category_id}
                                onChange={(event) =>
                                    form.setData(
                                        'category_id',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="">Uncategorized</option>
                                {categories.map((category) => (
                                    <option
                                        key={category.id}
                                        value={String(category.id)}
                                    >
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={form.errors.category_id}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    <div>
                        <InputLabel htmlFor="product-name" value="Name" />
                        <TextInput
                            id="product-name"
                            className="mt-1 block w-full"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            maxLength={255}
                            placeholder="e.g. Espresso Beans 1kg"
                            required
                        />
                        <InputError
                            message={form.errors.name}
                            className="mt-1.5"
                        />
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <InputLabel
                                    htmlFor="product-unit"
                                    value="Unit"
                                />
                                {onManageUnits && (
                                    <button
                                        type="button"
                                        onClick={onManageUnits}
                                        className="text-[11px] font-medium text-brand-600 hover:text-brand-700 focus:outline-none focus:underline"
                                    >
                                        Edit units
                                    </button>
                                )}
                            </div>
                            <select
                                id="product-unit"
                                className={selectClass}
                                value={form.data.unit}
                                onChange={(event) =>
                                    form.setData('unit', event.target.value)
                                }
                                required
                            >
                                {unitOptions.map((unit) => (
                                    <option key={unit} value={unit}>
                                        {unit}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                message={form.errors.unit}
                                className="mt-1.5"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="product-min-stock"
                                value="Min. stock"
                            />
                            <TextInput
                                id="product-min-stock"
                                type="number"
                                min="0"
                                step="1"
                                className="mt-1 block w-full"
                                value={form.data.min_stock}
                                onChange={(event) =>
                                    form.setData(
                                        'min_stock',
                                        event.target.value,
                                    )
                                }
                                required
                            />
                            <InputError
                                message={form.errors.min_stock}
                                className="mt-1.5"
                            />
                        </div>

                        <div>
                            <InputLabel
                                htmlFor="product-price"
                                value={`Price (${priceUnit}, optional)`}
                            />
                            <div className="relative mt-1">
                                <span
                                    className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-gray-500"
                                    aria-hidden="true"
                                >
                                    {priceUnit}
                                </span>
                                <TextInput
                                    id="product-price"
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    className={
                                        'block w-full ' +
                                        (priceUnit === 'IDR' ? 'pl-11' : 'pl-7')
                                    }
                                    value={form.data.price}
                                    onChange={(event) =>
                                        form.setData(
                                            'price',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={
                                        priceUnit === 'IDR' ? '0' : '0.00'
                                    }
                                />
                            </div>
                            <InputError
                                message={form.errors.price}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    {isEdit && product ? (
                        <p className="rounded-xl bg-brand-50/60 px-4 py-3 text-xs leading-5 text-gray-600 ring-1 ring-inset ring-brand-100">
                            Current stock:{' '}
                            <span className="font-medium text-ink">
                                {product.stock.toLocaleString()} {product.unit}
                            </span>
                            . Stock levels change through the Stock In / Stock
                            Out actions, not here.
                        </p>
                    ) : (
                        <div>
                            <InputLabel
                                htmlFor="product-opening-stock"
                                value="Opening stock (optional)"
                            />
                            <TextInput
                                id="product-opening-stock"
                                type="number"
                                min="0"
                                step="1"
                                className="mt-1 block w-full"
                                value={form.data.opening_stock}
                                onChange={(event) =>
                                    form.setData(
                                        'opening_stock',
                                        event.target.value,
                                    )
                                }
                                placeholder="0"
                            />
                            <p className="mt-1.5 text-xs text-gray-500">
                                Recorded as a stock-in log with the note
                                "Opening stock". Leave empty to start at zero.
                            </p>
                            <InputError
                                message={form.errors.opening_stock}
                                className="mt-1.5"
                            />
                        </div>
                    )}
                </div>

                <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-line bg-white px-5 py-4">
                    <SecondaryButton onClick={onClose} disabled={form.processing}>
                        Cancel
                    </SecondaryButton>
                    <PrimaryButton type="submit" disabled={form.processing}>
                        {form.processing
                            ? 'Saving…'
                            : isEdit
                              ? 'Save changes'
                              : 'Create product'}
                    </PrimaryButton>
                </div>
            </form>
        </SlideOver>
    );
}
