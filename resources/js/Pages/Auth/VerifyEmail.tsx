import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification" />

            <div className="mb-5">
                <h1 className="text-lg font-semibold tracking-tight text-ink">
                    Verify your email
                </h1>
                <p className="mt-1 text-[13px] leading-5 text-gray-500">
                    Thanks for signing up! Before getting started, please verify
                    your email address by clicking the link we just emailed to
                    you.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-[13px] font-medium text-emerald-600">
                    A new verification link has been sent to the email address
                    you provided during registration.
                </div>
            )}

            <form onSubmit={submit}>
                <div className="flex items-center justify-between gap-3">
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="rounded-md text-xs text-gray-500 underline-offset-2 hover:text-brand-700 hover:underline focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
                    >
                        Log Out
                    </Link>

                    <PrimaryButton disabled={processing}>
                        Resend Verification Email
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
