import { useEffect, useState } from 'react';
import { Edit3, Eye, Plus, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { FieldError } from '@/components/ui/FieldError';
import { fetchDesignations, saveDesignation, toggleDesignation } from '@/services/masterDataService';

const levelLabels = {
    1: 'Executive',
    2: 'Senior Executive',
    3: 'Supervisor',
    4: 'Manager',
    5: 'Senior Manager',
    6: 'Head',
    7: 'Director',
};

const emptyDesignation = {
    designation_name: '',
    department_id: '',
    description: '',
    level: '',
    is_active: true,
};

export function DesignationMasterPage() {
    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [editing, setEditing] = useState(null);
    const [errors, setErrors] = useState({});
    const [filterDepartment, setFilterDepartment] = useState('');
    const [form, setForm] = useState(emptyDesignation);
    const [message, setMessage] = useState('');
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [total, setTotal] = useState(0);

    async function load(nextPage = page) {
        const data = await fetchDesignations({ search, page: nextPage, department_id: filterDepartment });
        setDesignations(data.designations.data || []);
        setDepartments(data.departments || []);
        setPage(data.designations.current_page || 1);
        setTotal(data.designations.total || 0);
    }

    useEffect(() => { load(1); }, []);

    function editDesignation(designation) {
        setEditing(designation);
        setSelected(designation);
        setErrors({});
        setForm({ ...emptyDesignation, ...designation, department_id: designation.department_id || '', level: designation.level || '' });
    }

    async function submit(event) {
        event.preventDefault();
        setErrors({});
        setMessage('');
        try {
            const response = await saveDesignation(form, editing?.id);
            setMessage(response.message);
            setEditing(null);
            setForm(emptyDesignation);
            await load(page);
        } catch (error) {
            setErrors(error.response?.data?.errors || {});
            setMessage(error.response?.data?.message || 'Unable to save designation.');
        }
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Designation Master</h1>
                    <p className="mt-1 text-sm text-slate-500">Designation hierarchy for users, approvals, workflows, and reporting.</p>
                </div>
                <button className="kt-btn kt-btn-primary" onClick={() => { setEditing(null); setForm(emptyDesignation); }} type="button">
                    <Plus size={16} /> Create Designation
                </button>
            </section>

            {message && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div>}

            <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
                <div className="kt-card flex-col">
                    <div className="kt-card-header flex-wrap">
                        <div className="kt-input w-full max-w-md">
                            <Search size={16} />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search designations..." />
                        </div>
                        <select className="ha-input max-w-xs" value={filterDepartment} onChange={(event) => setFilterDepartment(event.target.value)}>
                            <option value="">All departments</option>
                            {departments.map((department) => <option key={department.id} value={department.id}>{department.department_name}</option>)}
                        </select>
                        <button className="kt-btn kt-btn-outline" onClick={() => load(1)} type="button">Search</button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="kt-table">
                            <thead><tr><th>Code</th><th>Designation Name</th><th>Department</th><th>Level</th><th>Status</th><th>Actions</th></tr></thead>
                            <tbody>
                                {designations.map((designation) => (
                                    <tr key={designation.id}>
                                        <td>{designation.designation_code}</td>
                                        <td>{designation.designation_name}</td>
                                        <td>{designation.department?.department_name || '-'}</td>
                                        <td>{designation.level ? `${designation.level} - ${levelLabels[designation.level]}` : '-'}</td>
                                        <td><span className={`kt-badge kt-badge-outline ${designation.is_active ? 'kt-badge-success' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>{designation.is_active ? 'Active' : 'Inactive'}</span></td>
                                        <td className="flex gap-2">
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => setSelected(designation)} type="button"><Eye size={16} /></button>
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => editDesignation(designation)} type="button"><Edit3 size={16} /></button>
                                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={async () => { await toggleDesignation(designation.id); await load(page); }} type="button">
                                                {designation.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="kt-card-footer justify-between">
                        <span className="text-sm text-slate-500">{total} designations</span>
                        <div className="flex gap-2">
                            <button className="kt-btn kt-btn-outline" disabled={page <= 1} onClick={() => load(page - 1)} type="button">Previous</button>
                            <button className="kt-btn kt-btn-outline" disabled={designations.length < 10} onClick={() => load(page + 1)} type="button">Next</button>
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <form className="kt-card flex-col" onSubmit={submit}>
                        <div className="kt-card-header"><h2 className="kt-card-title">{editing ? 'Edit Designation' : 'Create Designation'}</h2></div>
                        <div className="space-y-4 p-5">
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Designation Name</label>
                                <input className="ha-input" value={form.designation_name} onChange={(event) => setForm({ ...form, designation_name: event.target.value })} />
                                <FieldError message={errors.designation_name} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Department</label>
                                <select className="ha-input" value={form.department_id || ''} onChange={(event) => setForm({ ...form, department_id: event.target.value })}>
                                    <option value="">Select department</option>
                                    {departments.map((department) => <option key={department.id} value={department.id}>{department.department_name}</option>)}
                                </select>
                                <FieldError message={errors.department_id} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Level</label>
                                <select className="ha-input" value={form.level || ''} onChange={(event) => setForm({ ...form, level: event.target.value })}>
                                    <option value="">Select level</option>
                                    {Object.entries(levelLabels).map(([value, label]) => <option key={value} value={value}>{value} - {label}</option>)}
                                </select>
                                <FieldError message={errors.level} />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
                                <textarea className="ha-input min-h-24 py-3" value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} />
                            </div>
                            <label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium">
                                <input className="kt-checkbox" type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Active
                            </label>
                        </div>
                        <div className="kt-card-footer justify-end"><button className="kt-btn kt-btn-primary" type="submit">{editing ? 'Update Designation' : 'Save Designation'}</button></div>
                    </form>

                    {selected && (
                        <div className="kt-card flex-col">
                            <div className="kt-card-header"><h2 className="kt-card-title">Designation Details</h2></div>
                            <dl className="space-y-3 p-5 text-sm">
                                <div><dt className="text-slate-500">Code</dt><dd className="font-medium">{selected.designation_code}</dd></div>
                                <div><dt className="text-slate-500">Name</dt><dd className="font-medium">{selected.designation_name}</dd></div>
                                <div><dt className="text-slate-500">Department</dt><dd>{selected.department?.department_name || '-'}</dd></div>
                                <div><dt className="text-slate-500">Level</dt><dd>{selected.level ? `${selected.level} - ${levelLabels[selected.level]}` : '-'}</dd></div>
                            </dl>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
