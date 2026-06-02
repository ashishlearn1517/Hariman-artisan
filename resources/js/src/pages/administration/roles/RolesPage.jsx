import { useEffect, useMemo, useState } from 'react';
import { Edit3, Plus } from 'lucide-react';
import { FieldError } from '@/components/ui/FieldError';
import { fetchPermissions, fetchRoles, saveRole } from '@/services/accessControlService';

const emptyRole = { role_name: '', description: '', is_active: true, permission_ids: [] };

export function RolesPage() {
    const [editing, setEditing] = useState(null);
    const [errors, setErrors] = useState({});
    const [form, setForm] = useState(emptyRole);
    const [message, setMessage] = useState('');
    const [permissions, setPermissions] = useState({});
    const [roles, setRoles] = useState([]);

    async function load() {
        const [roleData, permissionData] = await Promise.all([fetchRoles(), fetchPermissions()]);
        setRoles(roleData);
        setPermissions(permissionData);
    }

    useEffect(() => { load(); }, []);

    const selectedPermissions = useMemo(() => new Set(form.permission_ids.map(Number)), [form.permission_ids]);

    function togglePermission(id) {
        const numericId = Number(id);
        setForm((current) => ({
            ...current,
            permission_ids: selectedPermissions.has(numericId)
                ? current.permission_ids.filter((permissionId) => Number(permissionId) !== numericId)
                : [...current.permission_ids, numericId],
        }));
    }

    async function submit(event) {
        event.preventDefault();
        setErrors({});
        setMessage('');
        try {
            const response = await saveRole(form, editing?.id);
            setMessage(response.message);
            setEditing(null);
            setForm(emptyRole);
            await load();
        } catch (error) {
            setErrors(error.response?.data?.errors || {});
            setMessage(error.response?.data?.message || 'Unable to save role.');
        }
    }

    function editRole(role) {
        setEditing(role);
        setErrors({});
        setForm({
            role_name: role.role_name,
            description: role.description || '',
            is_active: role.is_active,
            permission_ids: role.permissions?.map((permission) => permission.id) || [],
        });
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Roles & Permissions</h1>
                </div>
                <button className="kt-btn kt-btn-primary" onClick={() => { setEditing(null); setForm(emptyRole); }} type="button"><Plus size={16} /> Create Role</button>
            </section>

            {message && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div>}

            <section className="grid gap-6 xl:grid-cols-[420px_1fr]">
                <div className="kt-card flex-col">
                    <div className="kt-card-header"><h2 className="kt-card-title">Role List</h2></div>
                    <div className="divide-y divide-slate-200">
                        {roles.map((role) => (
                            <button key={role.id} className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-50" onClick={() => editRole(role)} type="button">
                                <span><span className="font-medium text-slate-950">{role.role_name}</span><span className="block text-xs text-slate-500">{role.users_count} users</span></span>
                                <Edit3 size={16} />
                            </button>
                        ))}
                    </div>
                </div>

                <form className="kt-card flex-col" onSubmit={submit}>
                    <div className="kt-card-header"><h2 className="kt-card-title">{editing ? 'Edit Role' : 'Create Role'}</h2></div>
                    <div className="grid gap-5 p-5 md:grid-cols-2">
                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Role Name</label>
                            <input className="ha-input" value={form.role_name} onChange={(event) => setForm({ ...form, role_name: event.target.value })} />
                            <FieldError message={errors.role_name} />
                        </div>
                        <label className="mt-6 flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium">
                            <input className="kt-checkbox" type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Active
                        </label>
                        <div className="md:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                            <textarea className="ha-input min-h-24 py-3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                        </div>
                    </div>
                    <div className="space-y-5 border-t border-slate-200 p-5">
                        {Object.entries(permissions).map(([module, items]) => (
                            <div key={module}>
                                <h3 className="mb-3 text-sm font-semibold text-slate-950">{module}</h3>
                                <div className="flex flex-wrap gap-3">
                                    {items.map((permission) => (
                                        <label key={permission.id} className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm">
                                            <input className="kt-checkbox" type="checkbox" checked={selectedPermissions.has(permission.id)} onChange={() => togglePermission(permission.id)} />
                                            {permission.permission_name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="kt-card-footer justify-end"><button className="kt-btn kt-btn-primary" type="submit">{editing ? 'Update Role' : 'Save Role'}</button></div>
                </form>
            </section>
        </div>
    );
}
