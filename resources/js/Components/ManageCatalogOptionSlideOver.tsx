import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

export interface CatalogOptionItem {
    id: number;
    name: string;
    products_count?: number;
}

export default function ManageCatalogOptionSlideOver({
    title,
    singularLabel,
    pluralLabel,
    helperText,
    placeholder,
    items,
    maxLength = 255,
    lowercase = false,
    allowDeleteWhenUsed = false,
    storeUrl,
    updateUrl,
    destroyUrl,
    onClose,
}: {
    title: string;
    singularLabel: string;
    pluralLabel: string;
    helperText: string;
    placeholder: string;
    items: CatalogOptionItem[];
    maxLength?: number;
    lowercase?: boolean;
    allowDeleteWhenUsed?: boolean;
    storeUrl: string;
    updateUrl: (id: number) => string;
    destroyUrl: (id: number) => string;
    onClose: () => void;
}) {
    const createForm = useForm({
        name: '',
    });

    const [editingId, setEditingId] = useState<number | null>(null);
    const editForm = useForm({
        name: '',
    });

    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const submitCreate = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        createForm.post(storeUrl, {
            preserveScroll: true,
            onSuccess: () => {
                createForm.reset();
            },
        });
    };

    const startEditing = (item: CatalogOptionItem) => {
        setConfirmDeleteId(null);
        setEditingId(item.id);
        editForm.setData('name', item.name);
        editForm.clearErrors();
    };

    const cancelEditing = () => {
        setEditingId(null);
        editForm.reset();
        editForm.clearErrors();
    };

    const submitEdit = (event: FormEvent<HTMLFormElement>, id: number) => {
        event.preventDefault();

        editForm.put(updateUrl(id), {
            preserveScroll: true,
            onSuccess: () => {
                setEditingId(null);
                editForm.reset();
            },
        });
    };

    const handleDelete = (item: CatalogOptionItem) => {
        const count = item.products_count ?? 0;

        if (!allowDeleteWhenUsed && count > 0) {
            return;
        }

        if (count > 0 && confirmDeleteId !== item.id) {
            setConfirmDeleteId(item.id);

            return;
        }

        router.delete(destroyUrl(item.id), {
            preserveScroll: true,
            onStart: () => setDeletingId(item.id),
            onFinish: () => {
                setDeletingId(null);
                setConfirmDeleteId(null);
            },
        });
    };

    return (
        <SlideOver show title={title} onClose={onClose}>
            <div className="flex min-h-full flex-col">
                <div className="flex-1 space-y-5 px-5 py-5">
                    <p className="text-xs leading-5 text-gray-500">
                        {helperText}
                    </p>

                    <form
                        onSubmit={submitCreate}
                        className="rounded-2xl border border-line bg-canvas/60 p-4"
                    >
                        <InputLabel
                            htmlFor={`new-${singularLabel}-name`}
                            value={`Add ${singularLabel}`}
                        />
                        <div className="mt-1.5 flex items-start gap-2">
                            <div className="min-w-0 flex-1">
                                <TextInput
                                    id={`new-${singularLabel}-name`}
                                    className={
                                        'block w-full ' +
                                        (lowercase ? 'lowercase' : '')
                                    }
                                    value={createForm.data.name}
                                    onChange={(event) =>
                                        createForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                    maxLength={maxLength}
                                    placeholder={placeholder}
                                    required
                                />
                                <InputError
                                    message={createForm.errors.name}
                                    className="mt-1.5"
                                />
                            </div>
                            <PrimaryButton
                                type="submit"
                                disabled={createForm.processing}
                                className="mt-0.5 shrink-0"
                            >
                                {createForm.processing ? 'Adding…' : 'Add'}
                            </PrimaryButton>
                        </div>
                    </form>

                    <div>
                        <div className="mb-2.5 flex items-center justify-between">
                            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                                Existing {pluralLabel} ({items.length})
                            </h3>
                        </div>

                        {items.length === 0 ? (
                            <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-xs text-gray-500">
                                No {pluralLabel} yet. Add your first{' '}
                                {singularLabel} above.
                            </p>
                        ) : (
                            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                                {items.map((item) => {
                                    const isEditing = editingId === item.id;
                                    const isConfirmingDelete =
                                        confirmDeleteId === item.id;
                                    const isDeleting = deletingId === item.id;
                                    const count = item.products_count ?? 0;
                                    const deleteBlocked =
                                        !allowDeleteWhenUsed && count > 0;

                                    return (
                                        <li key={item.id} className="px-4 py-3">
                                            {isEditing ? (
                                                <form
                                                    onSubmit={(event) =>
                                                        submitEdit(
                                                            event,
                                                            item.id,
                                                        )
                                                    }
                                                    className="space-y-2"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <TextInput
                                                            aria-label={`Edit ${singularLabel} name`}
                                                            className={
                                                                'block w-full ' +
                                                                (lowercase
                                                                    ? 'lowercase'
                                                                    : '')
                                                            }
                                                            value={
                                                                editForm.data
                                                                    .name
                                                            }
                                                            onChange={(event) =>
                                                                editForm.setData(
                                                                    'name',
                                                                    event.target
                                                                        .value,
                                                                )
                                                            }
                                                            maxLength={
                                                                maxLength
                                                            }
                                                            autoFocus
                                                            required
                                                        />
                                                        <PrimaryButton
                                                            type="submit"
                                                            disabled={
                                                                editForm.processing
                                                            }
                                                        >
                                                            {editForm.processing
                                                                ? 'Saving…'
                                                                : 'Save'}
                                                        </PrimaryButton>
                                                        <SecondaryButton
                                                            onClick={
                                                                cancelEditing
                                                            }
                                                            disabled={
                                                                editForm.processing
                                                            }
                                                        >
                                                            Cancel
                                                        </SecondaryButton>
                                                    </div>
                                                    <InputError
                                                        message={
                                                            editForm.errors.name
                                                        }
                                                    />
                                                </form>
                                            ) : (
                                                <div className="flex items-center justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate text-[13px] font-medium text-ink">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-[11px] text-gray-400">
                                                            {count}{' '}
                                                            {count === 1
                                                                ? 'product'
                                                                : 'products'}
                                                        </p>
                                                    </div>

                                                    {isConfirmingDelete ? (
                                                        <div className="flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        item,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isDeleting
                                                                }
                                                                className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-500 disabled:opacity-50"
                                                            >
                                                                {isDeleting
                                                                    ? 'Deleting…'
                                                                    : 'Confirm'}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setConfirmDeleteId(
                                                                        null,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isDeleting
                                                                }
                                                                className="rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-medium text-gray-600 transition hover:bg-gray-50"
                                                            >
                                                                Cancel
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <div className="flex items-center gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    startEditing(
                                                                        item,
                                                                    )
                                                                }
                                                                aria-label={`Edit ${singularLabel} ${item.name}`}
                                                                title={`Edit ${singularLabel}`}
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
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDelete(
                                                                        item,
                                                                    )
                                                                }
                                                                disabled={
                                                                    isDeleting ||
                                                                    deleteBlocked
                                                                }
                                                                aria-label={`Delete ${singularLabel} ${item.name}`}
                                                                title={
                                                                    deleteBlocked
                                                                        ? `Cannot delete ${singularLabel} while used by products`
                                                                        : `Delete ${singularLabel}`
                                                                }
                                                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line bg-white text-rose-500 shadow-none transition hover:border-rose-200 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-line disabled:hover:bg-white"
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
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </div>

                <div className="sticky bottom-0 flex items-center justify-end border-t border-line bg-white px-5 py-4">
                    <SecondaryButton onClick={onClose}>Done</SecondaryButton>
                </div>
            </div>
        </SlideOver>
    );
}
