import { Building2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { FieldError } from '@/components/ui/FieldError';
import { useAuth } from '@/contexts/AuthContext';
import { useApiForm } from '@/hooks/useApiForm';

export function RegisterPage() {
    const { signUp } = useAuth();
    const navigate = useNavigate();
    const form = useApiForm({ name: '', email: '', password: '', password_confirmation: '' });

    async function handleSubmit(event) {
        event.preventDefault();
        form.setProcessing(true);
        form.setStatus('');

        try {
            await signUp(form.values);
            navigate('/', { replace: true });
        } catch (error) {
            form.captureError(error, 'Unable to create account.');
        } finally {
            form.setProcessing(false);
        }
    }

    return (
        <div className="w-full max-w-md">
            <div className="mb-8">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <Building2 size={22} />
                </div>
                <h1 className="text-2xl font-semibold text-slate-950">Create ERP workspace</h1>
                <p className="mt-2 text-sm text-slate-500">Start with a secure administrator account for your manufacturing operation.</p>
            </div>
            <form className="space-y-5" onSubmit={handleSubmit}>
                {form.status && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.status}</div>}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
                    <input className="ha-input" name="name" value={form.values.name} onChange={form.updateField} autoComplete="name" />
                    <FieldError message={form.errors.name} />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
                    <input className="ha-input" name="email" type="email" value={form.values.email} onChange={form.updateField} autoComplete="email" />
                    <FieldError message={form.errors.email} />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                    <input className="ha-input" name="password" type="password" value={form.values.password} onChange={form.updateField} autoComplete="new-password" />
                    <FieldError message={form.errors.password} />
                </div>
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label>
                    <input className="ha-input" name="password_confirmation" type="password" value={form.values.password_confirmation} onChange={form.updateField} autoComplete="new-password" />
                    <FieldError message={form.errors.password_confirmation} />
                </div>
                <button className="ha-button ha-button-primary w-full" disabled={form.processing}>
                    {form.processing ? 'Creating account...' : 'Create account'}
                </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-500">
                Already registered? <Link className="font-semibold text-brand-600 hover:text-brand-700" to="/auth/signin">Sign in</Link>
            </p>
        </div>
    );
}
