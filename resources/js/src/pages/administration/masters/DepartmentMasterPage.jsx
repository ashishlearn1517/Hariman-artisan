import { useEffect, useState } from 'react';
import { Edit3, Eye, Plus, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { FieldError } from '@/components/ui/FieldError';
import { fetchDepartments, saveDepartment, toggleDepartment } from '@/services/masterDataService';

const emptyDepartment = {
    department_name: '',
    description: '',
    department_head_user_id: '',
    department_email: '',
    department_phone: '',
    is_active: true,
};

export function DepartmentMasterPage() {
    const [departments, setDepartments] = useState([]);
    const [editing, setEditing] = useState(null);
    const [errors, setErrors] = useState({});
    const [form, setForm] = useState(emptyDepartment);
    const [headUsers, setHeadUsers] = useState([]);
    const [message, setMessage] = useState('');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [total, setTotal] = useState(0);

    async function load(nextPage = page) {
        const data = await fetchDepartments({ search, page: nextPage });
        setDepartments(data.departments.data || []);
        setHeadUsers(data.head_users || []);
        setPage(data.departments.current_page || 1);
        setTotal(data.departments.total || 0);
    }

    useEffect(() => { load(1); }, []);

    function editDepartment(department) {
        setEditing(department);
        setSelected(department);
        setErrors({});
        setForm({ ...emptyDepartment, ...department, department_head_user_id: department.department_head_user_id || '' });
    }

    async function submit(event) {
        event.preventDefault();
        setErrors({});
        setMessage('');
        try {
            const response = await saveDepartment(form, editing?.id);
            setMessage(response.message);
            setEditing(null);
            setForm(emptyDepartment);
            await load(page);
        } catch (error) {
            setErrors(error.response?.data?.errors || {});
            setMessage(error.response?.data?.message || 'Unable to save department.');
        }
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Department Master</h1>
                    <p className="mt-1 text-sm text-slate-500">Departments used across users, projects, approvals, and reporting.</p>
                </div>
                <button className="kt-btn kt-btn-primary" onClick={() => { setEditing(null); setForm(emptyDepartment); }} type="button">
                    <Plus size={16} /> Create Department
                </button>
            </section>

            {message && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div>}

            <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
                <div className="kt-card flex-col">
                    <div className="kt-card-header">
                        <div className="kt-input w-full max-w-md">
                            <Search size={16} />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search departments..." />
                        </div>
                        <button className="kt-btn kt-btn-outline" onClick={() => load(1)} type="button">Search</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="kt-table">
                            <thead><tr><th>Code</th><th>Department Name</th><th>Department Head</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                {departments.map((department) => (
                                    <tr key={department.id}>
                                        <td>{department.department_code}</td>
                                        <td>{department.department_name}</td>
                                        <td>{department.head?.name || '-'}</td>
                                        <td><span className={`kt-badge kt-badge-outline ${department.is_active ? 'kt-badge-success' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>{department.is_active ? 'Active' : 'Inactive'}</span></td>
                                        <td className="flex gap-2">
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => setSelected(department)} type="button"><Eye size={16} /></button>
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => editDepartment(department)} type="button"><Edit3 size={16} /></button>
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={async () => { await toggleDepartment(department.id); await load(page); }} type="button">
                                                {department.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="kt-card-footer justify-between">
                        <span className="text-sm text-slate-500">{total} departments</span>
                        <div className="flex gap-2">
                            <button className="kt-btn kt-btn-outline" disabled={page <= 1} onClick={() => load(page - 1)} type="button">Previous</button>
                            <button className="kt-btn kt-btn-outline" disabled={departments.length < 10} onClick={() => load(page + 1)} type="button">Next</button>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <form className="kt-card flex-col" onSubmit={submit}>
                        <div className="kt-card-header"><h2 className="kt-card-title">{editing ? 'Edit Department' : 'Create Department'}</h2></div>
                        <div className="space-y-4 p-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Department Name</label>
                                <input className="ha-input" value={form.department_name} onChange={(event) => setForm({ ...form, department_name: event.target.value })} />
                                <FieldError message={errors.department_name} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Department Head</label>
                                <select className="ha-input" value={form.department_head_user_id || ''} onChange={(event) => setForm({ ...form, department_head_user_id: event.target.value })}>
                                    <option value="">Select user</option>
                                    {headUsers.map((user) => <option key={user.id} value={user.id}>{user.name || user.email}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Email</label>
                                <input className="ha-input" value={form.department_email || ''} onChange={(event) => setForm({ ...form, department_email: event.target.value })} />
                                <FieldError message={errors.department_email} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone</label>
                                <input className="ha-input" value={form.department_phone || ''} onChange={(event) => setForm({ ...form, department_phone: event.target.value })} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                                <textarea className="ha-input min-h-24 py-3" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                            </div>
                            <label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium">
                                <input className="kt-checkbox" type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Active
                            </label>
                        </div>
                        <div className="kt-card-footer justify-end"><button className="kt-btn kt-btn-primary" type="submit">{editing ? 'Update Department' : 'Save Department'}</button></div>
                    </form>

                    {selected && (
                        <div className="kt-card flex-col">
                            <div className="kt-card-header"><h2 className="kt-card-title">Department Details</h2></div>
                            <dl className="space-y-3 p-5 text-sm">
                                <div><dt className="text-slate-500">Code</dt><dd className="font-medium">{selected.department_code}</dd></div>
                                <div><dt className="text-slate-500">Name</dt><dd className="font-medium">{selected.department_name}</dd></div>
                                <div><dt className="text-slate-500">Head</dt><dd>{selected.head?.name || '-'}</dd></div>
                                <div><dt className="text-slate-500">Description</dt><dd>{selected.description || '-'}</dd></div>
                            </dl>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
