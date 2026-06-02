import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Save, Upload } from 'lucide-react';
import { FieldError } from '@/components/ui/FieldError';
import { fetchCompanyProfile, saveCompanyProfile } from '@/services/companyProfileService';
import { companyProfileTabs, fileFields, initialCompanyProfileValues } from './companyProfileFields';

function normalizeProfile(profile) {
    if (!profile) {
        return initialCompanyProfileValues;
    }

    const normalized = { ...initialCompanyProfileValues };

    Object.keys(normalized).forEach((key) => {
        if (fileFields.includes(key)) {
            normalized[key] = null;
            return;
        }

        normalized[key] = profile[key] ?? normalized[key];
    });

    return normalized;
}

function Field({ error, field, onChange, preview, value }) {
    if (field.type === 'file') {
        return (
            <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">{field.label}</label>
                <label className="flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center transition hover:border-brand-400 hover:bg-brand-50/40">
                    {preview ? (
                        <img className="mb-3 max-h-20 max-w-full rounded-md object-contain" src={preview} alt={field.label} />
                    ) : (
                        <Upload className="mb-3 text-slate-400" size={28} />
                    )}
                    <span className="text-sm font-medium text-slate-800">Upload {field.label}</span>
                    <span className="mt-1 text-xs text-slate-500">PNG, JPG, JPEG, or WebP up to 4 MB</span>
                    <input className="hidden" name={field.name} type="file" accept="image/png,image/jpeg,image/webp" onChange={onChange} />
                </label>
                <FieldError message={error} />
            </div>
        );
    }

    if (field.type === 'textarea') {
        return (
            <div className={field.span === 2 ? 'md:col-span-2' : ''}>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    {field.label} {field.required && <span className="text-rose-500">*</span>}
                </label>
                <textarea className="ha-input min-h-28 py-3" name={field.name} value={value ?? ''} onChange={onChange} />
                <FieldError message={error} />
            </div>
        );
    }

    if (field.type === 'checkbox') {
        return (
            <label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700">
                <input className="kt-checkbox" name={field.name} type="checkbox" checked={Boolean(value)} onChange={onChange} />
                {field.label}
            </label>
        );
    }

    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {field.label} {field.required && <span className="text-rose-500">*</span>}
            </label>
            <input className="ha-input" name={field.name} type={field.type || 'text'} value={value ?? ''} onChange={onChange} />
            <FieldError message={error} />
        </div>
    );
}

export function CompanyProfileFormPage() {
    const [activeTab, setActiveTab] = useState(companyProfileTabs[0].id);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [previews, setPreviews] = useState({});
    const [processing, setProcessing] = useState(false);
    const [profile, setProfile] = useState(null);
    const [values, setValues] = useState(initialCompanyProfileValues);

    const selectedTab = useMemo(
        () => companyProfileTabs.find((tab) => tab.id === activeTab) || companyProfileTabs[0],
        [activeTab],
    );

    useEffect(() => {
        fetchCompanyProfile()
            .then((data) => {
                setProfile(data);
                setValues(normalizeProfile(data));
                const existingPreviews = {};
                fileFields.forEach((field) => {
                    existingPreviews[field] = data?.[`${field}_url`] || '';
                });
                setPreviews(existingPreviews);
            })
            .finally(() => setLoading(false));
    }, []);

    function updateField(event) {
        const { checked, files, name, type, value } = event.target;

        setErrors((current) => ({ ...current, [name]: undefined }));

        if (type === 'file') {
            const file = files?.[0] || null;
            setValues((current) => ({ ...current, [name]: file }));
            setPreviews((current) => ({
                ...current,
                [name]: file ? URL.createObjectURL(file) : current[name],
            }));
            return;
        }

        setValues((current) => ({
            ...current,
            [name]: type === 'checkbox' ? checked : value,
        }));
    }

    async function submit(event) {
        event.preventDefault();
        setProcessing(true);
        setMessage('');
        setErrors({});

        try {
            const response = await saveCompanyProfile(values, profile?.id);
            setProfile(response.profile);
            setValues(normalizeProfile(response.profile));
            const savedPreviews = {};
            fileFields.forEach((field) => {
                savedPreviews[field] = response.profile?.[`${field}_url`] || previews[field] || '';
            });
            setPreviews(savedPreviews);
            setMessage(response.message);
        } catch (error) {
            setErrors(error.response?.data?.errors || {});
            setMessage(error.response?.data?.message || 'Unable to save company profile.');
        } finally {
            setProcessing(false);
        }
    }

    if (loading) {
        return <section className="kt-card p-6 text-sm text-slate-500">Loading company profile...</section>;
    }

    return (
        <form onSubmit={submit} className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Company Profile</h1>
                    <p className="mt-1 text-sm text-slate-500">Owner company details used across ERP documents, reports, and portals.</p>
                </div>
                <div className="flex gap-2">
                    {profile && (
                        <Link className="kt-btn kt-btn-outline" to="/administration/company-profile/view">
                            <Eye size={16} /> View Details
                        </Link>
                    )}
                    <button className="kt-btn kt-btn-primary" type="submit" disabled={processing}>
                        <Save size={16} /> {processing ? 'Saving...' : profile ? 'Update Profile' : 'Create Profile'}
                    </button>
                </div>
            </section>

            {message && (
                <div className={`rounded-lg border px-4 py-3 text-sm ${Object.keys(errors).length ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                    {message}
                </div>
            )}

            <section className="kt-card flex-col">
                <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-5 pt-4">
                    {companyProfileTabs.map((tab) => (
                        <button
                            key={tab.id}
                            className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${
                                activeTab === tab.id
                                    ? 'border-brand-600 text-brand-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
                <div className="grid gap-5 p-5 md:grid-cols-2">
                    {selectedTab.fields.map((field) => (
                        <Field
                            key={field.name}
                            error={errors[field.name]}
                            field={field}
                            onChange={updateField}
                            preview={previews[field.name]}
                            value={values[field.name]}
                        />
                    ))}
                </div>
            </section>
        </form>
    );
}
