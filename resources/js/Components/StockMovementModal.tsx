import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Modal from '@/Components/Modal';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import TextInput from '@/Components/TextInput';
import { Product, StockLogType } from '@/types';
import { useForm } from '@inertiajs/react';
import { FormEvent } from 'react';

export default function StockMovementModal({
    product,
    type,
    onClose,
}: {
    product: Product;
    type: StockLogType;
    onClose: () => void;
}) {
    const isIn = type === 'in';

    const form = useForm({
        type,
        quantity: '',
        notes: '',
    });

    const quantity = Number(form.data.quantity);
    const hasValidQuantity =
        form.data.quantity.trim() !== '' &&
        Number.isInteger(quantity) &&
        quantity > 0;
    const projectedStock = hasValidQuantity
        ? product.stock + (isIn ? quantity : -quantity)
        : product.stock;
    const insufficientStock = hasValidQuantity && projectedStock < 0;

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.post(route('products.stock.store', product.id), {
            preserveScroll: true,
            onSuccess: () => onClose(),
        });
    };

    const accentButtonClass = isIn
        ? '!bg-emerald-600 hover:!bg-emerald-500 focus:!bg-emerald-500 active:!bg-emerald-700'
        : '!bg-rose-600 hover:!bg-rose-500 focus:!bg-rose-500 active:!bg-rose-700';

    return (
        <Modal show onClose={onClose} maxWidth="md">
            <form onSubmit={submit} className="p-5">
                <div className="flex items-start gap-3">
                    <span
                        className={
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full ' +
                            (isIn
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-rose-50 text-rose-600')
                        }
                        aria-hidden="true"
                    >
                        <svg
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            {isIn ? (
                                <path
                                    fillRule="evenodd"
                                    d="M10 3a1 1 0 011 1v9.586l2.293-2.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 13.586V4a1 1 0 011-1z"
                                    clipRule="evenodd"
                                />
                            ) : (
                                <path
                                    fillRule="evenodd"
                                    d="M10 17a1 1 0 01-1-1V6.414L6.707 8.707a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 6.414V16a1 1 0 01-1 1z"
                                    clipRule="evenodd"
                                />
                            )}
                        </svg>
                    </span>
                    <div className="min-w-0">
                        <h2 className="text-base font-semibold text-ink">
                            {isIn ? 'Stock In' : 'Stock Out'}
                        </h2>
                        <p className="mt-0.5 truncate text-xs text-gray-500">
                            {product.name}{' '}
                            <span className="text-gray-400">
                                · {product.sku}
                            </span>
                        </p>
                    </div>
                </div>

                <div className="mt-4 space-y-1.5 rounded-xl bg-canvas px-4 py-3 text-[13px] ring-1 ring-inset ring-line">
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-gray-500">Current stock</span>
                        <span className="font-medium tabular-nums text-ink">
                            {product.stock.toLocaleString()} {product.unit}
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-gray-500">
                            After this {isIn ? 'addition' : 'removal'}
                        </span>
                        <span
                            className={
                                'font-medium tabular-nums ' +
                                (insufficientStock
                                    ? 'text-rose-600'
                                    : 'text-ink')
                            }
                        >
                            {projectedStock.toLocaleString()} {product.unit}
                        </span>
                    </div>
                </div>

                <div className="mt-4 space-y-4">
                    <div>
                        <InputLabel
                            htmlFor="movement-quantity"
                            value="Quantity"
                        />
                        <TextInput
                            id="movement-quantity"
                            type="number"
                            min="1"
                            step="1"
                            inputMode="numeric"
                            className="mt-1 block w-full"
                            value={form.data.quantity}
                            onChange={(event) =>
                                form.setData('quantity', event.target.value)
                            }
                            autoFocus
                            required
                        />
                        <InputError
                            message={form.errors.quantity}
                            className="mt-1.5"
                        />
                        {insufficientStock && !form.errors.quantity && (
                            <p className="mt-1.5 text-xs leading-5 text-rose-600">
                                Only {product.stock.toLocaleString()}{' '}
                                {product.unit} in stock. Reduce the quantity or
                                record a stock in first.
                            </p>
                        )}
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="movement-notes"
                            value="Notes (optional)"
                        />
                        <textarea
                            id="movement-notes"
                            rows={2}
                            maxLength={500}
                            className="mt-1 block w-full rounded-xl border-line shadow-sm focus:border-brand-400 focus:ring-brand-400"
                            placeholder={
                                isIn
                                    ? 'e.g. Delivery from supplier, PO-1042'
                                    : 'e.g. Counter sale, damaged goods'
                            }
                            value={form.data.notes}
                            onChange={(event) =>
                                form.setData('notes', event.target.value)
                            }
                        />
                        <InputError
                            message={form.errors.notes}
                            className="mt-1.5"
                        />
                    </div>
                </div>

                <div className="mt-5 flex justify-end gap-2">
                    <SecondaryButton
                        onClick={onClose}
                        disabled={form.processing}
                    >
                        Cancel
                    </SecondaryButton>
                    <PrimaryButton
                        type="submit"
                        disabled={
                            form.processing ||
                            !hasValidQuantity ||
                            insufficientStock
                        }
                        className={accentButtonClass}
                    >
                        {form.processing
                            ? 'Saving…'
                            : isIn
                              ? 'Add stock'
                              : 'Remove stock'}
                    </PrimaryButton>
                </div>
            </form>
        </Modal>
    );
}
