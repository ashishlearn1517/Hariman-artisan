import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Edit3, Plus, Search, ToggleLeft, ToggleRight } from 'lucide-react';
import { fetchProductMaster, saveProductMaster, toggleProductMaster } from '@/services/productManagementService';
import { productMasters } from './productMasterConfig';

export function ProductMasterPage() {
    const { master } = useParams();
    const config = productMasters[master] || productMasters.units;
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ is_active: true });
    const [items, setItems] = useState([]);
    const [lookups, setLookups] = useState({});
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');

    async function load() {
        const data = await fetchProductMaster(master, { search });
        setItems(data.items.data || []);
        setLookups(data.lookups || {});
    }

    useEffect(() => { setEditing(null); setForm({ is_active: true }); load(); }, [master]);

    async function submit(event) {
        event.preventDefault();
        const response = await saveProductMaster(master, form, editing?.id);
        setMessage(response.message);
        setEditing(null);
        setForm({ is_active: true });
        await load();
    }

    const fields = [{ name: config.name, label: config.title.replace(' Master', ' Name') }, ...(config.extra || []), { name: 'description', label: 'Description' }];

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Products</p><h1 className="mt-2 text-2xl font-semibold text-slate-950">{config.title}</h1></div>
                <button className="kt-btn kt-btn-primary" onClick={() => { setEditing(null); setForm({ is_active: true }); }} type="button"><Plus size={16} /> Create</button>
            </section>
            {message && <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">{message}</div>}
            <section className="grid gap-6 xl:grid-cols-[1fr_420px]">
                <div className="kt-card flex-col">
                    <div className="kt-card-header"><div className="kt-input w-full max-w-md"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." /></div><button className="kt-btn kt-btn-outline" onClick={load} type="button">Search</button></div>
                    <div className="overflow-x-auto"><table className="kt-table"><thead><tr><th>Code</th><th>Name</th><th>Status</th><th>Actions</th></tr></thead><tbody>{items.map((item) => <tr key={item.id}><td>{item[config.code]}</td><td>{item[config.name]}</td><td>{item.is_active ? 'Active' : 'Inactive'}</td><td className="flex gap-2"><button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => { setEditing(item); setForm(item); }} type="button"><Edit3 size={16} /></button><button className="kt-btn kt-btn-outline kt-btn-icon" onClick={async () => { await toggleProductMaster(master, item.id); await load(); }} type="button">{item.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}</button></td></tr>)}</tbody></table></div>
                </div>
                <form className="kt-card flex-col" onSubmit={submit}>
                    <div className="kt-card-header"><h2 className="kt-card-title">{editing ? 'Edit' : 'Create'} {config.title}</h2></div>
                    <div className="space-y-4 p-5">
                        <div><label className="mb-1.5 block text-sm font-medium">Code</label><input className="ha-input" value={form[config.code] || ''} readOnly placeholder="Auto generated" /></div>
                        {fields.map((field) => <div key={field.name}><label className="mb-1.5 block text-sm font-medium">{field.label}</label>{field.lookup ? <select className="ha-input" value={form[field.name] || ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}><option value="">Select</option>{(lookups[field.lookup] || []).map((row) => <option key={row.id} value={row.id}>{row[field.labelKey]}</option>)}</select> : field.type === 'checkbox' ? <input className="kt-checkbox" type="checkbox" checked={Boolean(form[field.name])} onChange={(e) => setForm({ ...form, [field.name]: e.target.checked })} /> : <input className="ha-input" value={form[field.name] || ''} onChange={(e) => setForm({ ...form, [field.name]: e.target.value })} />}</div>)}
                        <label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium"><input className="kt-checkbox" type="checkbox" checked={form.is_active ?? true} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label>
                    </div>
                    <div className="kt-card-footer justify-end"><button className="kt-btn kt-btn-primary" type="submit">Save</button></div>
                </form>
            </section>
        </div>
    );
}
