import { Eye, EyeOff, LoaderCircle, LogIn } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FieldError } from '@/components/ui/FieldError';
import { brand } from '@/config/brand';
import { useAuth } from '@/contexts/AuthContext';
import { useApiForm } from '@/hooks/useApiForm';

export function LoginPage() {
    const { signIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const form = useApiForm({ email: '', password: '' });
    const [passwordVisible, setPasswordVisible] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        form.setProcessing(true);
        form.setStatus('');

        try {
            await signIn(form.values);
            navigate(location.state?.from?.pathname || '/', { replace: true });
        } catch (error) {
            form.captureError(error, 'Unable to sign in.');
        } finally {
            form.setProcessing(false);
        }
    }

    return (
        <div className="w-full">
            <div className="mb-7 text-center">
                <div className="mx-auto mb-5 flex h-16 max-w-[260px] items-center justify-center overflow-hidden rounded-md bg-slate-950">
                    <img className="h-full w-full object-contain" src={brand.logo} alt={`${brand.name} logo`} />
                </div>
                <div className="mx-auto mb-4 inline-flex h-10 w-10 items-center justify-center rounded-md bg-brand-50 text-brand-600">
                    <LogIn size={20} />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Sign In</h1>
                <p className="mt-1.5 text-sm text-slate-500">Welcome back. Log in with your credentials.</p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit}>
                {form.status && <div className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{form.status}</div>}
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                    <input className="ha-input" name="email" type="email" placeholder="Your email" value={form.values.email} onChange={form.updateField} autoComplete="email" />
                    <FieldError message={form.errors.email} />
                </div>
                <div>
                    <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-sm font-medium text-slate-700">Password</label>
                    </div>
                    <div className="relative">
                        <input
                            className="ha-input pr-11"
                            name="password"
                            type={passwordVisible ? 'text' : 'password'}
                            placeholder="Your password"
                            value={form.values.password}
                            onChange={form.updateField}
                            autoComplete="current-password"
                        />
                        <button
                            className="absolute right-0 top-0 grid h-11 w-11 place-items-center text-slate-400 hover:text-slate-700"
                            type="button"
                            onClick={() => setPasswordVisible((visible) => !visible)}
                            title={passwordVisible ? 'Hide password' : 'Show password'}
                        >
                            {passwordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <FieldError message={form.errors.password} />
                </div>
                <div className="flex items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                        <input className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" type="checkbox" defaultChecked />
                        Remember me
                    </label>
                    <Link className="text-sm font-semibold text-slate-900 hover:text-brand-600" to="/auth/forgot-password">Forgot Password?</Link>
                </div>
                <button className="ha-button ha-button-primary w-full" disabled={form.processing}>
                    {form.processing ? (
                        <span className="flex items-center gap-2">
                            <LoaderCircle className="h-4 w-4 animate-spin" /> Loading...
                        </span>
                    ) : (
                        'Sign In'
                    )}
                </button>
            </form>
            <p className="mt-5 text-center text-sm text-slate-500">
                Don't have an account? <Link className="font-semibold text-slate-900 hover:text-brand-600" to="/auth/signup">Sign Up</Link>
            </p>
        </div>
    );
}
