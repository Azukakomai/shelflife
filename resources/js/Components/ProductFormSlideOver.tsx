import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductThumbnail from '@/Components/ProductThumbnail';
import SecondaryButton from '@/Components/SecondaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { Category, Product } from '@/types';
import { useForm } from '@inertiajs/react';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';

const UNIT_SUGGESTIONS = ['pcs', 'box', 'kg', 'ltr', 'pack'];

const selectClass =
    'mt-1 block w-full rounded-md border-gray-300 py-2 pl-3 pr-8 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

export default function ProductFormSlideOver({
    product,
    categories,
    onClose,
}: {
    product: Product | null;
    categories: Category[];
    onClose: () => void;
}) {
    const isEdit = product !== null;

    const form = useForm({
        sku: product?.sku ?? '',
        name: product?.name ?? '',
        category_id:
            product?.category_id != null ? String(product.category_id) : '',
        unit: product?.unit ?? 'pcs',
        min_stock: product ? String(product.min_stock) : '5',
        price: product?.price ?? '',
        opening_stock: '',
        image: null as File | null,
        remove_image: false,
    });

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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
                <div className="flex-1 space-y-5 px-6 py-6">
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
                                    className="block w-full text-sm text-gray-600 file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-gray-800 file:px-3 file:py-2 file:text-xs file:font-semibold file:uppercase file:tracking-widest file:text-white hover:file:bg-gray-700"
                                />
                                <p className="mt-1.5 text-xs text-gray-500">
                                    JPG, PNG or WebP, up to 2 MB.
                                </p>
                                {isEdit && product.image_url && (
                                    <label className="mt-2 inline-flex items-center gap-2 text-sm text-gray-600">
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
                            <InputLabel
                                htmlFor="product-category"
                                value="Category"
                            />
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
                            <InputLabel htmlFor="product-unit" value="Unit" />
                            <TextInput
                                id="product-unit"
                                list="product-unit-options"
                                className="mt-1 block w-full"
                                value={form.data.unit}
                                onChange={(event) =>
                                    form.setData('unit', event.target.value)
                                }
                                maxLength={20}
                                placeholder="pcs"
                                required
                            />
                            <datalist id="product-unit-options">
                                {UNIT_SUGGESTIONS.map((unit) => (
                                    <option key={unit} value={unit} />
                                ))}
                            </datalist>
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
                                value="Price (optional)"
                            />
                            <TextInput
                                id="product-price"
                                type="number"
                                min="0"
                                step="0.01"
                                className="mt-1 block w-full"
                                value={form.data.price}
                                onChange={(event) =>
                                    form.setData('price', event.target.value)
                                }
                                placeholder="0.00"
                            />
                            <InputError
                                message={form.errors.price}
                                className="mt-1.5"
                            />
                        </div>
                    </div>

                    {isEdit && product ? (
                        <p className="rounded-lg bg-gray-50 px-4 py-3 text-sm text-gray-600 ring-1 ring-inset ring-gray-200">
                            Current stock:{' '}
                            <span className="font-semibold text-gray-900">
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

                <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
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
