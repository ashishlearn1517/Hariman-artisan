import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Edit3 } from 'lucide-react';
import { fetchCompanyProfile } from '@/services/companyProfileService';
import { companyProfileTabs, fileFields } from './companyProfileFields';

function Value({ field, profile }) {
    if (field.type === 'file') {
        const url = profile[`${field.name}_url`];

        return (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <dt className="text-xs font-semibold uppercase text-slate-500">{field.label}</dt>
                <dd className="mt-3">
                    {url ? (
                        <img className="max-h-24 max-w-full rounded-md object-contain" src={url} alt={field.label} />
                    ) : (
                        <span className="text-sm text-slate-400">Not uploaded</span>
                    )}
                </dd>
            </div>
        );
    }

    if (field.type === 'checkbox') {
        return (
            <div>
                <dt className="text-xs font-semibold uppercase text-slate-500">{field.label}</dt>
                <dd className="mt-1 text-sm font-medium text-slate-900">{profile[field.name] ? 'Active' : 'Inactive'}</dd>
            </div>
        );
    }

    return (
        <div>
            <dt className="text-xs font-semibold uppercase text-slate-500">{field.label}</dt>
            <dd className="mt-1 whitespace-pre-line text-sm text-slate-900">{profile[field.name] || '-'}</dd>
        </div>
    );
}

export function CompanyProfileViewPage() {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        fetchCompanyProfile()
            .then(setProfile)
            .finally(() => setLoading(false));
    }, []);

    if (loading) {
        return <section className="kt-card p-6 text-sm text-slate-500">Loading company profile...</section>;
    }

    if (!profile) {
        return <Navigate to="/administration/company-profile" replace />;
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Company Profile Details</h1>
                    <p className="mt-1 text-sm text-slate-500">Single owner-company profile for ERP documents and communication.</p>
                </div>
                <Link className="kt-btn kt-btn-primary" to="/administration/company-profile">
                    <Edit3 size={16} /> Edit Profile
                </Link>
            </section>

            <section className="kt-card flex-col">
                <div className="kt-card-header">
                    <div>
                        <h2 className="kt-card-title">{profile.company_name}</h2>
                        <p className="mt-1 text-sm text-slate-500">{profile.legal_company_name || 'Legal name not set'}</p>
                    </div>
                    <span className={`kt-badge kt-badge-outline ${profile.is_active ? 'kt-badge-success' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                        {profile.is_active ? 'Active' : 'Inactive'}
                    </span>
                </div>

                <div className="space-y-8 p-5">
                    {companyProfileTabs.map((tab) => (
                        <div key={tab.id}>
                            <h3 className="mb-4 text-base font-semibold text-slate-950">{tab.label}</h3>
                            <dl className={`grid gap-5 ${tab.fields.some((field) => fileFields.includes(field.name)) ? 'md:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
                                {tab.fields.map((field) => (
                                    <Value key={field.name} field={field} profile={profile} />
                                ))}
                            </dl>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
