import AuthSwitch from '@/Components/AuthSwitch';

export default function Register({
    canResetPassword = true,
}: {
    canResetPassword?: boolean;
}) {
    return (
        <AuthSwitch
            initialMode="register"
            canResetPassword={canResetPassword}
        />
    );
}
