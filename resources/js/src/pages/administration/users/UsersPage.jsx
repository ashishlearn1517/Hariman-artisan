import { useEffect, useState } from 'react';
import { Edit3, Plus, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { FieldError } from '@/components/ui/FieldError';
import { fetchUsers, saveUser, toggleUser } from '@/services/accessControlService';

const emptyUser = {
    employee_code: '',
    first_name: '',
    last_name: '',
    email: '',
    mobile: '',
    password: '',
    department_id: '',
    designation_id: '',
    role_id: '',
    is_active: true,
    profile_photo: null,
};

export function UsersPage() {
    const [editing, setEditing] = useState(null);
    const [errors, setErrors] = useState({});
    const [form, setForm] = useState(emptyUser);
    const [message, setMessage] = useState('');
    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [roles, setRoles] = useState([]);
    const [search, setSearch] = useState('');
    const [users, setUsers] = useState([]);

    async function load(params = {}) {
        const data = await fetchUsers(params);
        setUsers(data.users.data || []);
        setRoles(data.roles || []);
        setDepartments(data.departments || []);
        setDesignations(data.designations || []);
    }

    useEffect(() => {
        load();
    }, []);

    function editUser(user) {
        setEditing(user);
        setErrors({});
        setForm({
            ...emptyUser,
            ...user,
            password: '',
            role_id: user.role_id || '',
            department_id: user.department_id || '',
            designation_id: user.designation_id || '',
            profile_photo: null,
        });
    }

    async function submit(event) {
        event.preventDefault();
        setErrors({});
        setMessage('');
        try {
            const response = await saveUser(form, editing?.id);
            setMessage(response.message);
            setEditing(null);
            setForm(emptyUser);
            await load({ search });
        } catch (error) {
            setErrors(error.response?.data?.errors || {});
            setMessage(error.response?.data?.message || 'Unable to save user.');
        }
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Administration</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Users</h1>
                </div>
                <button className="kt-btn kt-btn-primary" onClick={() => { setEditing(null); setForm(emptyUser); }} type="button">
                    <Plus size={16} /> Create User
                </button>
            </section>

            {message && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">{message}</div>}

            <section className="kt-card flex-col">
                <div className="kt-card-header">
                    <div className="kt-input w-full max-w-md">
                        <Search size={16} />
                        <input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && load({ search })} placeholder="Search users..." />
                    </div>
                    <button className="kt-btn kt-btn-outline" onClick={() => load({ search })} type="button">Search</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="kt-table">
                        <thead><tr><th>User</th><th>Email</th><th>Department</th><th>Designation</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td>{user.first_name} {user.last_name}<div className="text-xs text-slate-500">{user.employee_code || '-'}</div></td>
                                    <td>{user.email}</td>
                                    <td>{user.department?.department_name || '-'}</td>
                                    <td>{user.designation_master?.designation_name || '-'}</td>
                                    <td>{user.role?.role_name || '-'}</td>
                                    <td>{user.is_active ? 'Active' : 'Inactive'}</td>
                                    <td className="flex gap-2">
                                        <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => editUser(user)} type="button"><Edit3 size={16} /></button>
                                        <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={async () => { await toggleUser(user.id); await load({ search }); }} type="button">
                                            {user.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <form className="kt-card flex-col" onSubmit={submit}>
                <div className="kt-card-header"><h2 className="kt-card-title">{editing ? 'Edit User' : 'Create User'}</h2></div>
                <div className="grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
                    {['employee_code','first_name','last_name','email','mobile'].map((name) => (
                        <div key={name}>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">{name.replaceAll('_', ' ')}</label>
                            <input className="ha-input" name={name} value={form[name] || ''} onChange={(event) => setForm({ ...form, [name]: event.target.value })} />
                            <FieldError message={errors[name]} />
                        </div>
                    ))}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">Department</label>
                        <select className="ha-input" value={form.department_id || ''} onChange={(event) => setForm({ ...form, department_id: event.target.value, designation_id: '' })}>
                            <option value="">Select department</option>
                            {departments.map((department) => <option key={department.id} value={department.id}>{department.department_name}</option>)}
                        </select>
                        <FieldError message={errors.department_id} />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">Designation</label>
                        <select className="ha-input" value={form.designation_id || ''} onChange={(event) => setForm({ ...form, designation_id: event.target.value })}>
                            <option value="">Select designation</option>
                            {designations
                                .filter((designation) => !form.department_id || Number(designation.department_id) === Number(form.department_id))
                                .map((designation) => <option key={designation.id} value={designation.id}>{designation.designation_name}</option>)}
                        </select>
                        <FieldError message={errors.designation_id} />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">Designation Text</label>
                        <input className="ha-input" value={form.designation || ''} onChange={(event) => setForm({ ...form, designation: event.target.value })} />
                        <FieldError message={errors.designation} />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
                        <input className="ha-input" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                        <FieldError message={errors.password} />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">Role</label>
                        <select className="ha-input" value={form.role_id || ''} onChange={(event) => setForm({ ...form, role_id: event.target.value })}>
                            <option value="">Select role</option>
                            {roles.map((role) => <option key={role.id} value={role.id}>{role.role_name}</option>)}
                        </select>
                        <FieldError message={errors.role_id} />
                    </div>
                    <label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium">
                        <input className="kt-checkbox" type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} /> Active
                    </label>
                </div>
                <div className="kt-card-footer justify-end"><button className="kt-btn kt-btn-primary" type="submit">{editing ? 'Update User' : 'Save User'}</button></div>
            </form>
        </div>
    );
}
