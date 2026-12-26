import AuthSwitch from '@/Components/AuthSwitch';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    return (
        <AuthSwitch
            initialMode="login"
            status={status}
            canResetPassword={canResetPassword}
        />
    );
}
