import { useEffect, useState } from 'react';
import { fetchPermissions } from '@/services/accessControlService';

export function PermissionsPage() {
    const [permissions, setPermissions] = useState({});

    useEffect(() => {
        fetchPermissions().then(setPermissions);
    }, []);

    return (
        <div className="space-y-6">
            <section>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                <h1 className="mt-2 text-2xl font-semibold text-slate-950">Permissions</h1>
                <p className="mt-1 text-sm text-slate-500">Permission catalog grouped by ERP module.</p>
            </section>
            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {Object.entries(permissions).map(([module, items]) => (
                    <div key={module} className="kt-card flex-col">
                        <div className="kt-card-header"><h2 className="kt-card-title">{module}</h2></div>
                        <div className="space-y-3 p-5">
                            {items.map((permission) => (
                                <label key={permission.id} className="flex items-center gap-3 text-sm text-slate-700">
                                    <input className="kt-checkbox" type="checkbox" checked readOnly />
                                    {permission.permission_name}
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </section>
        </div>
    );
}
