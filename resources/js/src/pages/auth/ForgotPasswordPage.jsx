import { KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FieldError } from '@/components/ui/FieldError';
import { useApiForm } from '@/hooks/useApiForm';
import { forgotPassword } from '@/services/authService';

export function ForgotPasswordPage() {
    const form = useApiForm({ email: '' });

    async function handleSubmit(event) {
        event.preventDefault();
        form.setProcessing(true);
        form.setStatus('');

        try {
            const message = await forgotPassword(form.values);
            form.setStatus(message);
        } catch (error) {
            form.captureError(error, 'Unable to request reset link.');
        } finally {
            form.setProcessing(false);
        }
    }

    return (
        <div className="w-full max-w-md">
            <div className="mb-8">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <KeyRound size={22} />
                </div>
                <h1 className="text-2xl font-semibold text-slate-950">Reset password</h1>
                <p className="mt-2 text-sm text-slate-500">Enter your email and Laravel will send a reset link using the configured mail driver.</p>
            </div>
            <form className="space-y-5" onSubmit={handleSubmit}>
                {form.status && <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-700">{form.status}</div>}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
                    <input className="ha-input" name="email" type="email" value={form.values.email} onChange={form.updateField} autoComplete="email" />
                    <FieldError message={form.errors.email} />
                </div>
                <button className="ha-button ha-button-primary w-full" disabled={form.processing}>
                    {form.processing ? 'Sending link...' : 'Send reset link'}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
                Remembered it? <Link className="font-semibold text-brand-600 hover:text-brand-700" to="/auth/signin">Back to sign in</Link>
            </p>
        </div>
    );
}
