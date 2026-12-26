import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import { captureAuthMorph, clearAuthMorph } from '@/lib/authMorph';
import { Head, Link, useForm } from '@inertiajs/react';
import { FormEventHandler, useRef, useState } from 'react';

export default function AuthSwitch({
    initialMode = 'login',
    status,
    canResetPassword = true,
}: {
    initialMode?: 'login' | 'register';
    status?: string;
    canResetPassword?: boolean;
}) {
    const [isSignUp, setIsSignUp] = useState(initialMode === 'register');
    const [morphingOut, setMorphingOut] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const loginForm = useForm({
        email: '',
        password: '',
        remember: false as boolean,
    });

    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submitLogin: FormEventHandler = (e) => {
        e.preventDefault();

        loginForm.post(route('login'), {
            onStart: () => {
                captureAuthMorph(containerRef.current);
                setMorphingOut(true);
            },
            onError: () => {
                clearAuthMorph();
                setMorphingOut(false);
            },
            onFinish: () => loginForm.reset('password'),
        });
    };

    const submitRegister: FormEventHandler = (e) => {
        e.preventDefault();

        registerForm.post(route('register'), {
            onStart: () => {
                captureAuthMorph(containerRef.current);
                setMorphingOut(true);
            },
            onError: () => {
                clearAuthMorph();
                setMorphingOut(false);
            },
            onFinish: () =>
                registerForm.reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="auth-switch">
            <Head title={isSignUp ? 'Register' : 'Log in'} />

            <style>{`
                .auth-switch,
                .auth-switch * {
                    box-sizing: border-box;
                }

                .auth-switch {
                    font-family: 'Open Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    background: linear-gradient(135deg, #1171ef 0%, #11cdef 55%, #5e72e4 100%);
                    min-height: 100vh;
                    width: 100%;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 20px;
                }

                .auth-switch .auth-container {
                    position: relative;
                    width: 100%;
                    max-width: 920px;
                    min-height: 600px;
                    background: #ffffff;
                    border-radius: 20px;
                    box-shadow: 0 25px 50px rgba(23, 43, 77, 0.25);
                    overflow: hidden;
                    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease;
                }

                .auth-switch .auth-container.morphing-out {
                    transform: scale(1.015);
                }

                .auth-switch .forms-container {
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    top: 0;
                    left: 0;
                }

                .auth-switch .signin-signup {
                    position: absolute;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    left: 75%;
                    width: 50%;
                    transition: 1s 0.7s ease-in-out;
                    display: grid;
                    grid-template-columns: 1fr;
                    z-index: 5;
                }

                .auth-switch form {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-direction: column;
                    padding: 0 3.25rem;
                    transition: all 0.2s 0.7s;
                    overflow: hidden;
                    grid-column: 1 / 2;
                    grid-row: 1 / 2;
                }

                .auth-switch form.sign-up-form {
                    opacity: 0;
                    z-index: 1;
                    pointer-events: none;
                }

                .auth-switch form.sign-in-form {
                    z-index: 2;
                }

                .auth-switch .title {
                    font-size: 2rem;
                    color: #374151;
                    margin-bottom: 6px;
                    font-weight: 700;
                    letter-spacing: -0.02em;
                }

                .auth-switch .subtitle {
                    font-size: 0.875rem;
                    color: #6b7280;
                    margin-bottom: 14px;
                    text-align: center;
                }

                .auth-switch .field-group {
                    max-width: 360px;
                    width: 100%;
                    margin: 6px 0;
                }

                .auth-switch .input-field {
                    width: 100%;
                    background-color: #f3f4f6;
                    height: 48px;
                    border-radius: 9999px;
                    display: grid;
                    grid-template-columns: 44px 1fr;
                    align-items: center;
                    padding: 0 14px 0 6px;
                    position: relative;
                    transition: background-color 0.2s, box-shadow 0.2s;
                }

                .auth-switch .input-field:focus-within {
                    background-color: #eceef2;
                    box-shadow: 0 0 0 2px #11cdef;
                }

                .auth-switch .input-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #6b7280;
                }

                .auth-switch .input-field input {
                    background: transparent;
                    outline: none;
                    border: none;
                    box-shadow: none;
                    line-height: 1.25;
                    font-weight: 500;
                    font-size: 0.9375rem;
                    color: #1f2937;
                    width: 100%;
                    padding: 0;
                }

                .auth-switch .input-field input:focus {
                    outline: none;
                    border: none;
                    box-shadow: none;
                }

                .auth-switch .input-field input::placeholder {
                    color: #9ca3af;
                    font-weight: 400;
                }

                .auth-switch .auth-btn {
                    width: 160px;
                    background: linear-gradient(135deg, #5e72e4 0%, #825ee4 100%);
                    border: none;
                    outline: none;
                    height: 46px;
                    border-radius: 9999px;
                    color: #fff;
                    text-transform: uppercase;
                    letter-spacing: 0.04em;
                    font-weight: 600;
                    margin: 14px 0 6px;
                    cursor: pointer;
                    transition: 0.3s;
                    font-size: 0.85rem;
                    box-shadow: 0 4px 6px rgba(50, 50, 93, 0.12), 0 1px 3px rgba(0, 0, 0, 0.08);
                }

                .auth-switch .auth-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 7px 14px rgba(50, 50, 93, 0.18), 0 3px 6px rgba(0, 0, 0, 0.1);
                }

                .auth-switch .auth-btn:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .auth-switch .panels-container {
                    position: absolute;
                    height: 100%;
                    width: 100%;
                    top: 0;
                    left: 0;
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                }

                .auth-switch .auth-panel {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                    justify-content: space-around;
                    text-align: center;
                    z-index: 6;
                }

                .auth-switch .left-panel {
                    pointer-events: all;
                    padding: 3rem 17% 2rem 12%;
                }

                .auth-switch .right-panel {
                    pointer-events: none;
                    padding: 3rem 12% 2rem 17%;
                }

                .auth-switch .auth-panel .content {
                    color: #fff;
                    transition: transform 0.9s ease-in-out;
                    transition-delay: 0.6s;
                }

                .auth-switch .auth-panel h3 {
                    font-weight: 700;
                    line-height: 1.2;
                    font-size: 1.5rem;
                    margin-bottom: 10px;
                }

                .auth-switch .auth-panel p {
                    font-size: 0.95rem;
                    line-height: 1.5;
                    padding: 0.5rem 0 1.2rem;
                    color: rgba(255, 255, 255, 0.92);
                }

                .auth-switch .auth-btn.transparent {
                    margin: 0;
                    background: none;
                    border: 2px solid #fff;
                    width: 136px;
                    height: 41px;
                    font-weight: 600;
                    font-size: 0.8rem;
                }

                .auth-switch .auth-btn.transparent:hover {
                    background: rgba(255, 255, 255, 0.14);
                    transform: translateY(-2px);
                    box-shadow: none;
                }

                .auth-switch .right-panel .content {
                    transform: translateX(800px);
                }

                .auth-switch .auth-container.sign-up-mode:before {
                    transform: translate(100%, -50%);
                    right: 52%;
                }

                .auth-switch .auth-container.sign-up-mode .left-panel .content {
                    transform: translateX(-800px);
                }

                .auth-switch .auth-container.sign-up-mode .signin-signup {
                    left: 25%;
                }

                .auth-switch .auth-container.sign-up-mode form.sign-up-form {
                    opacity: 1;
                    z-index: 2;
                    pointer-events: all;
                }

                .auth-switch .auth-container.sign-up-mode form.sign-in-form {
                    opacity: 0;
                    z-index: 1;
                    pointer-events: none;
                }

                .auth-switch .auth-container.sign-up-mode .right-panel .content {
                    transform: translateX(0%);
                }

                .auth-switch .auth-container.sign-up-mode .left-panel {
                    pointer-events: none;
                }

                .auth-switch .auth-container.sign-up-mode .right-panel {
                    pointer-events: all;
                }

                .auth-switch .auth-container:before {
                    content: "";
                    position: absolute;
                    height: 2000px;
                    width: 2000px;
                    top: -10%;
                    right: 48%;
                    transform: translateY(-50%);
                    background: linear-gradient(-45deg, #1171ef 0%, #11cdef 55%, #5e72e4 100%);
                    transition: 1.8s ease-in-out;
                    border-radius: 50%;
                    z-index: 6;
                }

                @media (max-width: 870px) {
                    .auth-switch .auth-container {
                        min-height: 820px;
                        height: 92vh;
                    }
                    .auth-switch .signin-signup {
                        width: 100%;
                        top: 95%;
                        transform: translate(-50%, -100%);
                        transition: 1s 0.8s ease-in-out;
                    }
                    .auth-switch .signin-signup,
                    .auth-switch .auth-container.sign-up-mode .signin-signup {
                        left: 50%;
                    }
                    .auth-switch .panels-container {
                        grid-template-columns: 1fr;
                        grid-template-rows: 1fr 2fr 1fr;
                    }
                    .auth-switch .auth-panel {
                        flex-direction: row;
                        justify-content: space-around;
                        align-items: center;
                        padding: 2rem 8%;
                        grid-column: 1 / 2;
                    }
                    .auth-switch .right-panel {
                        grid-row: 3 / 4;
                    }
                    .auth-switch .left-panel {
                        grid-row: 1 / 2;
                    }
                    .auth-switch .auth-panel .content {
                        padding-right: 15%;
                        transition: transform 0.9s ease-in-out;
                        transition-delay: 0.8s;
                    }
                    .auth-switch .auth-panel h3 {
                        font-size: 1.2rem;
                    }
                    .auth-switch .auth-panel p {
                        font-size: 0.78rem;
                        padding: 0.4rem 0 0.8rem;
                    }
                    .auth-switch .auth-btn.transparent {
                        width: 112px;
                        height: 36px;
                        font-size: 0.72rem;
                    }
                    .auth-switch .auth-container:before {
                        width: 1500px;
                        height: 1500px;
                        transform: translateX(-50%);
                        left: 30%;
                        bottom: 68%;
                        right: initial;
                        top: initial;
                        transition: 2s ease-in-out;
                    }
                    .auth-switch .auth-container.sign-up-mode:before {
                        transform: translate(-50%, 100%);
                        bottom: 32%;
                        right: initial;
                    }
                    .auth-switch .auth-container.sign-up-mode .left-panel .content {
                        transform: translateY(-300px);
                    }
                    .auth-switch .auth-container.sign-up-mode .right-panel .content {
                        transform: translateY(0px);
                    }
                    .auth-switch .right-panel .content {
                        transform: translateY(300px);
                    }
                    .auth-switch .auth-container.sign-up-mode .signin-signup {
                        top: 5%;
                        transform: translate(-50%, 0);
                    }
                }

                @media (max-width: 570px) {
                    .auth-switch form {
                        padding: 0 1.5rem;
                    }
                    .auth-switch .auth-panel .content {
                        padding: 0.5rem 1rem;
                    }
                }
            `}</style>

            <div
                ref={containerRef}
                className={
                    'auth-container' +
                    (isSignUp ? ' sign-up-mode' : '') +
                    (morphingOut ? ' morphing-out' : '')
                }
            >
                <div className="forms-container">
                    <div className="signin-signup">
                        <form
                            className="sign-in-form"
                            onSubmit={submitLogin}
                            aria-hidden={isSignUp}
                        >
                            <h2 className="title">Sign in</h2>
                            <p className="subtitle">
                                Sign in to manage your inventory.
                            </p>

                            {status && (
                                <div className="mb-3 max-w-[360px] text-center text-xs font-medium text-emerald-600">
                                    {status}
                                </div>
                            )}

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
                                            <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="email"
                                        name="email"
                                        value={loginForm.data.email}
                                        autoComplete="username"
                                        placeholder="Email"
                                        aria-label="Email"
                                        onChange={(e) =>
                                            loginForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={loginForm.errors.email}
                                    className="mt-1 px-3"
                                />
                            </div>

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </span>
                                    <input
                                        type="password"
                                        name="password"
                                        value={loginForm.data.password}
                                        autoComplete="current-password"
                                        placeholder="Password"
                                        aria-label="Password"
                                        onChange={(e) =>
                                            loginForm.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={loginForm.errors.password}
                                    className="mt-1 px-3"
                                />
                            </div>

                            <div className="mt-2 flex w-full max-w-[360px] items-center justify-between px-2">
                                <label className="flex items-center">
                                    <Checkbox
                                        name="remember"
                                        checked={loginForm.data.remember}
                                        onChange={(e) =>
                                            loginForm.setData(
                                                'remember',
                                                (e.target.checked ||
                                                    false) as false,
                                            )
                                        }
                                    />
                                    <span className="ms-2 text-xs text-gray-600">
                                        Remember me
                                    </span>
                                </label>

                                {canResetPassword && (
                                    <Link
                                        href={route('password.request')}
                                        className="text-xs text-gray-500 underline-offset-2 hover:text-[#5e72e4] hover:underline focus:outline-none focus:ring-2 focus:ring-[#11cdef] focus:ring-offset-2"
                                    >
                                        Forgot password?
                                    </Link>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={loginForm.processing}
                                className="auth-btn"
                            >
                                {loginForm.processing ? 'Signing in…' : 'Login'}
                            </button>
                        </form>

                        <form
                            className="sign-up-form"
                            onSubmit={submitRegister}
                            aria-hidden={!isSignUp}
                        >
                            <h2 className="title">Sign up</h2>
                            <p className="subtitle">
                                Start tracking your inventory in minutes.
                            </p>

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path d="M10 8a3 3 0 100-6 3 3 0 000 6zM3.465 14.493a1.23 1.23 0 00.41 1.412A9.957 9.957 0 0010 18c2.31 0 4.438-.784 6.131-2.1.43-.333.604-.903.408-1.41a7.002 7.002 0 00-13.074.003z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="text"
                                        name="name"
                                        value={registerForm.data.name}
                                        autoComplete="name"
                                        placeholder="Name"
                                        aria-label="Name"
                                        onChange={(e) =>
                                            registerForm.setData(
                                                'name',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={registerForm.errors.name}
                                    className="mt-1 px-3"
                                />
                            </div>

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" />
                                            <path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" />
                                        </svg>
                                    </span>
                                    <input
                                        type="email"
                                        name="email"
                                        value={registerForm.data.email}
                                        autoComplete="username"
                                        placeholder="Email"
                                        aria-label="Email"
                                        onChange={(e) =>
                                            registerForm.setData(
                                                'email',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={registerForm.errors.email}
                                    className="mt-1 px-3"
                                />
                            </div>

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </span>
                                    <input
                                        type="password"
                                        name="password"
                                        value={registerForm.data.password}
                                        autoComplete="new-password"
                                        placeholder="Password"
                                        aria-label="Password"
                                        onChange={(e) =>
                                            registerForm.setData(
                                                'password',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={registerForm.errors.password}
                                    className="mt-1 px-3"
                                />
                            </div>

                            <div className="field-group">
                                <div className="input-field">
                                    <span
                                        className="input-icon"
                                        aria-hidden="true"
                                    >
                                        <svg
                                            className="h-4 w-4"
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M10 1a4.5 4.5 0 00-4.5 4.5V9H5a2 2 0 00-2 2v6a2 2 0 002 2h10a2 2 0 002-2v-6a2 2 0 00-2-2h-.5V5.5A4.5 4.5 0 0010 1zm3 8V5.5a3 3 0 10-6 0V9h6z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    </span>
                                    <input
                                        type="password"
                                        name="password_confirmation"
                                        value={
                                            registerForm.data
                                                .password_confirmation
                                        }
                                        autoComplete="new-password"
                                        placeholder="Confirm password"
                                        aria-label="Confirm password"
                                        onChange={(e) =>
                                            registerForm.setData(
                                                'password_confirmation',
                                                e.target.value,
                                            )
                                        }
                                        required
                                    />
                                </div>
                                <InputError
                                    message={
                                        registerForm.errors
                                            .password_confirmation
                                    }
                                    className="mt-1 px-3"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={registerForm.processing}
                                className="auth-btn"
                            >
                                {registerForm.processing
                                    ? 'Signing up…'
                                    : 'Sign up'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="panels-container">
                    <div className="auth-panel left-panel">
                        <div className="content">
                            <h3>New here?</h3>
                            <p>
                                Join Shelflife today and start managing your
                                products, stock levels, and history in seconds.
                            </p>
                            <button
                                type="button"
                                className="auth-btn transparent"
                                onClick={() => setIsSignUp(true)}
                            >
                                Sign up
                            </button>
                        </div>
                    </div>

                    <div className="auth-panel right-panel">
                        <div className="content">
                            <h3>One of us?</h3>
                            <p>
                                Welcome back! Sign in to continue managing your
                                inventory.
                            </p>
                            <button
                                type="button"
                                className="auth-btn transparent"
                                onClick={() => setIsSignUp(false)}
                            >
                                Sign in
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
