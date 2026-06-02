import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Edit3, Eye, FileText, Maximize2, Package, Plus, Save, Search, Trash2, ToggleLeft, ToggleRight, X } from 'lucide-react';
import {
    deleteProduct,
    deleteProductDocument,
    deleteProductImage,
    deleteProductVideo,
    fetchProduct,
    fetchProducts,
    saveProduct,
    toggleProduct,
} from '@/services/productManagementService';

const emptyProduct = {
    product_type_id: '', product_category_id: '', product_name: '', description: '', vendor_code: '', supplier_code: '', country_of_origin_id: '',
    range_ids: [], collection_ids: [], material_ids: [], material_description: '',
    length: '', breadth: '', height: '', dimension_unit: 'CM', net_weight: '', gross_weight: '', weight_unit: 'KG', assembly_required: false,
    product_status: 'Draft', lifecycle_status: 'Development', is_active: true, prices: [], master_images: [], supporting_images: [], documents: [], videos: [],
};

const tabs = ['Basic Information', 'Classification', 'Materials', 'Dimensions & Weight', 'Pricing', 'Product Media', 'Documents', 'Videos'];

function MultiSelect({ options, value, onChange, labelKey }) {
    return <select multiple className="ha-input min-h-28 py-2" value={value.map(String)} onChange={(event) => onChange(Array.from(event.target.selectedOptions).map((option) => Number(option.value)))}>{options.map((item) => <option key={item.id} value={item.id}>{item[labelKey]}</option>)}</select>;
}

function ProductAlert({ alert, onClose }) {
    if (!alert) return null;

    const isSuccess = alert.type === 'success';

    return (
        <div className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/30 p-4 pt-24">
            <div className={`w-full max-w-md rounded-lg border bg-white p-5 shadow-xl ${isSuccess ? 'border-emerald-200' : 'border-rose-200'}`}>
                <div className="flex items-start gap-4">
                    <div className={`mt-1 flex h-10 w-10 items-center justify-center rounded-full ${isSuccess ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                        {isSuccess ? <CheckCircle2 size={22} /> : <AlertCircle size={22} />}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-base font-semibold text-slate-950">{isSuccess ? 'Success' : 'Unable to complete action'}</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-600">{alert.message}</p>
                    </div>
                    <button className="text-slate-400 hover:text-slate-700" onClick={onClose} type="button">
                        <X size={18} />
                    </button>
                </div>
                <div className="mt-5 flex justify-end">
                    <button className={isSuccess ? 'kt-btn kt-btn-primary' : 'kt-btn kt-btn-outline'} onClick={onClose} type="button">OK</button>
                </div>
            </div>
        </div>
    );
}

export function ProductRegistrationPage() {
    const [activeTab, setActiveTab] = useState(tabs[0]);
    const [form, setForm] = useState(emptyProduct);
    const [lookups, setLookups] = useState({});
    const [message, setMessage] = useState('');
    const [alert, setAlert] = useState(null);
    const [editingProductId, setEditingProductId] = useState(null);
    const [existingMedia, setExistingMedia] = useState({ documents: [], images: [], videos: [] });
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [detailOpen, setDetailOpen] = useState(false);
    const [activeImage, setActiveImage] = useState(null);
    const [zoomImage, setZoomImage] = useState(null);

    async function load(nextSearch = search) {
        const data = await fetchProducts({ search: nextSearch });
        setProducts(data.products.data || []);
        setLookups(data.lookups || {});
    }

    useEffect(() => { load(); }, []);

    const cbm = useMemo(() => {
        const volume = Number(form.length || 0) * Number(form.breadth || 0) * Number(form.height || 0);
        return { cm: volume / 1000000, mm: volume / 1000000000, inch: volume / 61023.744 };
    }, [form.length, form.breadth, form.height]);

    async function submit(event) {
        event.preventDefault();
        try {
            const response = await saveProduct(form, editingProductId);
            setMessage(response.message);
            setAlert({ type: 'success', message: response.message });
            setSelected(response.product);
            setForm(emptyProduct);
            setEditingProductId(null);
            setExistingMedia({ documents: [], images: [], videos: [] });
            setSearch('');
            const data = await fetchProducts({ search: '' });
            setProducts(data.products.data || []);
            setLookups(data.lookups || {});
        } catch (error) {
            const errors = error.response?.data?.errors || {};
            const firstError = Object.values(errors).flat().find(Boolean);
            setAlert({ type: 'error', message: firstError || error.response?.data?.message || 'Product could not be saved.' });
        }
    }

    function field(name, label, type = 'text') {
        return <div><label className="mb-1.5 block text-sm font-medium">{label}</label><input className="ha-input" type={type} value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} /></div>;
    }

    async function editProduct(product) {
        const fullProduct = await fetchProduct(product.id);
        setEditingProductId(fullProduct.id);
        setSelected(fullProduct);
        setActiveTab('Basic Information');
        setForm({
            ...emptyProduct,
            ...fullProduct,
            product_type_id: fullProduct.product_type_id || '',
            product_category_id: fullProduct.product_category_id || '',
            country_of_origin_id: fullProduct.country_of_origin_id || '',
            range_ids: fullProduct.ranges?.map((item) => item.id) || [],
            collection_ids: fullProduct.collections?.map((item) => item.id) || [],
            material_ids: fullProduct.materials?.map((item) => item.id) || [],
            prices: fullProduct.prices?.map((item) => ({ currency_id: item.currency_id, price: item.price })) || [],
            master_images: [],
            supporting_images: [],
            documents: [],
            videos: [],
        });
        setExistingMedia({
            documents: fullProduct.documents || [],
            images: fullProduct.images || [],
            videos: fullProduct.videos || [],
        });
    }

    async function refreshEditedProduct(productId) {
        const fullProduct = await fetchProduct(productId);
        setSelected(fullProduct);
        setExistingMedia({
            documents: fullProduct.documents || [],
            images: fullProduct.images || [],
            videos: fullProduct.videos || [],
        });
        await load();
    }

    async function removeMedia(kind, mediaId) {
        if (! editingProductId) return;
        if (! window.confirm(`Delete this ${kind}?`)) return;

        const handlers = {
            image: deleteProductImage,
            document: deleteProductDocument,
            video: deleteProductVideo,
        };

        const response = await handlers[kind](editingProductId, mediaId);
        setMessage(response.message);
        setAlert({ type: 'success', message: response.message });
        await refreshEditedProduct(editingProductId);
    }

    async function viewProduct(product) {
        const fullProduct = await fetchProduct(product.id);
        setSelected(fullProduct);
        setActiveImage(fullProduct.images?.[0] || null);
        setDetailOpen(true);
    }

    async function removeProduct(product) {
        if (! window.confirm(`Delete ${product.product_name}?`)) return;
        try {
            const response = await deleteProduct(product.id);
            setMessage(response.message);
            setAlert({ type: 'success', message: response.message });
            setSelected(null);
            if (editingProductId === product.id) {
                setEditingProductId(null);
                setForm(emptyProduct);
                setExistingMedia({ documents: [], images: [], videos: [] });
            }
            await load();
        } catch (error) {
            setAlert({ type: 'error', message: error.response?.data?.message || 'Product could not be deleted.' });
        }
    }

    return (
        <div className="space-y-6">
            <ProductAlert alert={alert} onClose={() => setAlert(null)} />
            <section className="flex flex-wrap items-center justify-between gap-4"><div><p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Products</p><h1 className="mt-2 text-2xl font-semibold text-slate-950">Registration</h1><p className="mt-1 text-sm text-slate-500">ERP, catalog, export, and B2B product master registration.</p></div></section>
            {message && <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div>}
            <form className="kt-card flex-col" onSubmit={submit}>
                <div className="flex gap-1 overflow-x-auto border-b border-slate-200 px-5 pt-4">{tabs.map((tab) => <button key={tab} className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium ${activeTab === tab ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500'}`} onClick={() => setActiveTab(tab)} type="button">{tab}</button>)}</div>
                <div className="grid gap-5 p-5 md:grid-cols-2 xl:grid-cols-3">
                    {activeTab === 'Basic Information' && <><div><label className="mb-1.5 block text-sm font-medium">Product Type</label><select className="ha-input" value={form.product_type_id} onChange={(e) => setForm({ ...form, product_type_id: e.target.value })}><option value="">Select</option>{(lookups.product_types || []).map((item) => <option key={item.id} value={item.id}>{item.product_type_name}</option>)}</select></div>{field('product_name', 'Product Name')}<div><label className="mb-1.5 block text-sm font-medium">Product Status</label><select className="ha-input" value={form.product_status} onChange={(e) => setForm({ ...form, product_status: e.target.value })}><option>Draft</option><option>Active</option><option>Discontinued</option><option>Archived</option></select></div><div><label className="mb-1.5 block text-sm font-medium">Lifecycle Status</label><select className="ha-input" value={form.lifecycle_status} onChange={(e) => setForm({ ...form, lifecycle_status: e.target.value })}><option>Development</option><option>Sampling</option><option>Approved</option><option>Production</option><option>Discontinued</option></select></div><label className="mt-6 flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium"><input className="kt-checkbox" type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active</label><div className="md:col-span-2">{field('description', 'Description')}</div></>}
                    {activeTab === 'Classification' && <><div><label className="mb-1.5 block text-sm font-medium">Product Category</label><select className="ha-input" value={form.product_category_id} onChange={(e) => setForm({ ...form, product_category_id: e.target.value })}><option value="">Select</option>{(lookups.product_categories || []).map((item) => <option key={item.id} value={item.id}>{item.category_name}</option>)}</select></div><div><label className="mb-1.5 block text-sm font-medium">Ranges</label><MultiSelect options={lookups.ranges || []} value={form.range_ids} onChange={(range_ids) => setForm({ ...form, range_ids })} labelKey="range_name" /></div><div><label className="mb-1.5 block text-sm font-medium">Collections</label><MultiSelect options={lookups.collections || []} value={form.collection_ids} onChange={(collection_ids) => setForm({ ...form, collection_ids })} labelKey="collection_name" /></div>{field('vendor_code', 'Vendor Code')}{field('supplier_code', 'Supplier Code')}<div><label className="mb-1.5 block text-sm font-medium">Country Of Origin</label><select className="ha-input" value={form.country_of_origin_id} onChange={(e) => setForm({ ...form, country_of_origin_id: e.target.value })}><option value="">Select</option>{(lookups.countries || []).map((item) => <option key={item.id} value={item.id}>{item.country_name}</option>)}</select></div></>}
                    {activeTab === 'Materials' && <><div><label className="mb-1.5 block text-sm font-medium">Material Used</label><MultiSelect options={lookups.materials || []} value={form.material_ids} onChange={(material_ids) => setForm({ ...form, material_ids })} labelKey="material_name" /></div><div>{field('material_description', 'Material Description')}</div></>}
                    {activeTab === 'Dimensions & Weight' && <>{field('length', 'Length', 'number')}{field('breadth', 'Breadth', 'number')}{field('height', 'Height', 'number')}<div><label className="mb-1.5 block text-sm font-medium">Dimension Unit</label><select className="ha-input" value={form.dimension_unit} onChange={(e) => setForm({ ...form, dimension_unit: e.target.value })}><option>CM</option><option>MM</option><option>INCH</option></select></div>{field('net_weight', 'Net Weight', 'number')}{field('gross_weight', 'Gross Weight', 'number')}<div><label className="mb-1.5 block text-sm font-medium">Weight Unit</label><select className="ha-input" value={form.weight_unit} onChange={(e) => setForm({ ...form, weight_unit: e.target.value })}><option>KG</option><option>GRAM</option></select></div><label className="flex h-11 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-medium"><input className="kt-checkbox" type="checkbox" checked={form.assembly_required} onChange={(e) => setForm({ ...form, assembly_required: e.target.checked })} /> Assembly Required</label><div className="md:col-span-2 xl:col-span-3 text-sm text-slate-600">CBM CM: {cbm.cm.toFixed(6)} | CBM MM: {cbm.mm.toFixed(6)} | CBM INCH: {cbm.inch.toFixed(6)}</div></>}
                    {activeTab === 'Pricing' && <div className="md:col-span-2 xl:col-span-3 space-y-3">{(lookups.currencies || []).map((currency) => <label key={currency.id} className="grid gap-3 md:grid-cols-[160px_1fr]"><span className="text-sm font-medium">{currency.currency_code}</span><input className="ha-input" type="number" onChange={(e) => setForm({ ...form, prices: [...form.prices.filter((p) => Number(p.currency_id) !== currency.id), { currency_id: currency.id, price: e.target.value }] })} /></label>)}</div>}
                    {activeTab === 'Product Media' && <><div><label className="mb-1.5 block text-sm font-medium">Master Images</label><input className="ha-input py-2" type="file" multiple accept="image/*" onChange={(e) => setForm({ ...form, master_images: Array.from(e.target.files).slice(0, 6) })} /></div><div><label className="mb-1.5 block text-sm font-medium">Supporting Images</label><input className="ha-input py-2" type="file" multiple accept="image/*" onChange={(e) => setForm({ ...form, supporting_images: Array.from(e.target.files).slice(0, 10) })} /></div>{editingProductId && <div className="md:col-span-2 xl:col-span-3"><h3 className="mb-3 text-sm font-semibold text-slate-950">Existing Images</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{existingMedia.images.map((image) => <div key={image.id} className="rounded-lg border border-slate-200 p-3"><img className="mb-3 aspect-square w-full rounded-md object-cover" src={image.file_url} alt="Product" /><div className="mb-2 text-xs text-slate-500">{image.image_type} image</div><button className="kt-btn kt-btn-outline w-full text-rose-600" onClick={() => removeMedia('image', image.id)} type="button"><Trash2 size={15} /> Delete</button></div>)}{existingMedia.images.length === 0 && <p className="text-sm text-slate-500">No existing images.</p>}</div></div>}</>}
                    {activeTab === 'Documents' && <><div><label className="mb-1.5 block text-sm font-medium">Documents</label><input className="ha-input py-2" type="file" multiple accept=".pdf,.doc,.docx,.ppt,.pptx" onChange={(e) => setForm({ ...form, documents: Array.from(e.target.files).slice(0, 3) })} /></div>{editingProductId && <div className="md:col-span-2 xl:col-span-3"><h3 className="mb-3 text-sm font-semibold text-slate-950">Existing Documents</h3><div className="space-y-2">{existingMedia.documents.map((doc) => <div key={doc.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"><a className="text-sm font-medium text-brand-600" href={doc.file_url} target="_blank" rel="noreferrer">{doc.document_name || 'Document'}</a><button className="kt-btn kt-btn-outline text-rose-600" onClick={() => removeMedia('document', doc.id)} type="button"><Trash2 size={15} /> Delete</button></div>)}{existingMedia.documents.length === 0 && <p className="text-sm text-slate-500">No existing documents.</p>}</div></div>}</>}
                    {activeTab === 'Videos' && <><div><label className="mb-1.5 block text-sm font-medium">Videos</label><input className="ha-input py-2" type="file" multiple accept="video/mp4" onChange={(e) => setForm({ ...form, videos: Array.from(e.target.files).slice(0, 2) })} /></div>{editingProductId && <div className="md:col-span-2 xl:col-span-3"><h3 className="mb-3 text-sm font-semibold text-slate-950">Existing Videos</h3><div className="grid gap-3 md:grid-cols-2">{existingMedia.videos.map((video) => <div key={video.id} className="rounded-lg border border-slate-200 p-3"><video className="mb-3 w-full rounded-md" src={video.file_url} controls /><div className="mb-2 text-sm text-slate-600">{video.video_name || 'Video'}</div><button className="kt-btn kt-btn-outline w-full text-rose-600" onClick={() => removeMedia('video', video.id)} type="button"><Trash2 size={15} /> Delete</button></div>)}{existingMedia.videos.length === 0 && <p className="text-sm text-slate-500">No existing videos.</p>}</div></div>}</>}
                </div>
                <div className="kt-card-footer justify-between">
                    {editingProductId ? <button className="kt-btn kt-btn-outline" onClick={() => { setEditingProductId(null); setForm(emptyProduct); setExistingMedia({ documents: [], images: [], videos: [] }); }} type="button"><Plus size={16} /> New Product</button> : <span />}
                    <button className="kt-btn kt-btn-primary" type="submit"><Save size={16} /> {editingProductId ? 'Update Product' : 'Save Product'}</button>
                </div>
            </form>
            <section className="kt-card flex-col">
                <div className="kt-card-header flex-wrap">
                    <div>
                        <h2 className="kt-card-title">Registered Products</h2>
                        <p className="mt-1 text-sm text-slate-500">{products.length} product{products.length === 1 ? '' : 's'} currently visible</p>
                    </div>
                    <div className="flex w-full gap-2 sm:w-auto">
                        <div className="kt-input w-full sm:w-80"><Search size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." /></div>
                        <button className="kt-btn kt-btn-outline" onClick={() => load()} type="button">Search</button>
                        <button className="kt-btn kt-btn-outline" onClick={() => { setSearch(''); load(''); }} type="button">Clear</button>
                    </div>
                </div>
                <div className="overflow-x-auto"><table className="kt-table"><thead><tr><th>Code</th><th>SKU</th><th>Name</th><th>Status</th><th>Active</th><th>Actions</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td>{product.product_code}</td><td>{product.sku}</td><td>{product.product_name}</td><td>{product.product_status}</td><td>{product.is_active ? 'Active' : 'Inactive'}</td><td className="flex gap-2"><button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => viewProduct(product)} type="button" title="View"><Eye size={16} /></button><button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => editProduct(product)} type="button" title="Edit"><Edit3 size={16} /></button><button className="kt-btn kt-btn-outline kt-btn-icon" onClick={async () => { try { const response = await toggleProduct(product.id); setAlert({ type: 'success', message: response.message }); await load(); } catch (error) { setAlert({ type: 'error', message: error.response?.data?.message || 'Product status could not be updated.' }); } }} type="button" title="Active / inactive">{product.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}</button><button className="kt-btn kt-btn-outline kt-btn-icon text-rose-600" onClick={() => removeProduct(product)} type="button" title="Delete"><Trash2 size={16} /></button></td></tr>)}{products.length === 0 && <tr><td colSpan="6" className="text-center text-slate-500">No products found. Clear search or register a new product.</td></tr>}</tbody></table></div>
            </section>
            {detailOpen && selected && (
                <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4">
                    <section className="mt-6 w-full max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">Product Detail</p>
                                <h2 className="mt-1 text-xl font-semibold text-slate-950">{selected.product_name}</h2>
                            </div>
                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => { setDetailOpen(false); setZoomImage(null); }} type="button" title="Close">
                                <X size={18} />
                            </button>
                        </div>
                        <div className="grid gap-6 p-5 lg:grid-cols-[380px_1fr]">
                            <div className="space-y-4">
                                <div className="relative flex aspect-square items-center justify-center rounded-lg border border-slate-200 bg-slate-50">
                                    {activeImage?.file_url ? (
                                        <button className="group h-full w-full cursor-zoom-in" onClick={() => setZoomImage(activeImage)} type="button" title="Click to enlarge image">
                                            <img className="h-full w-full rounded-lg object-contain" src={activeImage.file_url} alt={selected.product_name} />
                                            <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white/90 text-slate-600 shadow-sm transition group-hover:text-brand-600">
                                                <Maximize2 size={17} />
                                            </span>
                                            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/75 px-3 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                                                Click to enlarge
                                            </span>
                                        </button>
                                    ) : (
                                        <div className="text-center text-slate-400">
                                            <Package className="mx-auto mb-3" size={56} />
                                            <p className="text-sm">No product image uploaded</p>
                                        </div>
                                    )}
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {(selected.images || []).slice(0, 8).map((image) => (
                                        <button key={image.id} className={`aspect-square overflow-hidden rounded-md border bg-white p-1 transition hover:border-brand-400 ${activeImage?.id === image.id ? 'border-brand-600 ring-2 ring-brand-100' : 'border-slate-200'}`} onClick={() => setActiveImage(image)} type="button" title="View this image">
                                            <img className="h-full w-full rounded object-cover" src={image.file_url} alt={selected.product_name} />
                                        </button>
                                    ))}
                                </div>
                                {selected.qr_code_url && (
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <p className="mb-3 text-sm font-semibold text-slate-950">QR Code</p>
                                        <img className="h-32 w-32" src={selected.qr_code_url} alt="QR Code" />
                                    </div>
                                )}
                            </div>
                            <div className="space-y-6">
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="kt-badge kt-badge-outline kt-badge-success">{selected.is_active ? 'Active' : 'Inactive'}</span>
                                        <span className="kt-badge kt-badge-outline border-slate-200 bg-slate-50 text-slate-600">{selected.product_status}</span>
                                        <span className="kt-badge kt-badge-outline border-slate-200 bg-slate-50 text-slate-600">{selected.lifecycle_status}</span>
                                    </div>
                                    <p className="mt-4 text-sm leading-6 text-slate-600">{selected.description || 'No description added.'}</p>
                                </div>
                                <div className="grid gap-4 md:grid-cols-3">
                                    <div className="rounded-lg border border-slate-200 p-4"><p className="text-xs uppercase text-slate-500">Product Code</p><p className="mt-1 font-semibold">{selected.product_code}</p></div>
                                    <div className="rounded-lg border border-slate-200 p-4"><p className="text-xs uppercase text-slate-500">SKU</p><p className="mt-1 font-semibold">{selected.sku}</p></div>
                                    <div className="rounded-lg border border-slate-200 p-4"><p className="text-xs uppercase text-slate-500">Barcode</p><p className="mt-1 font-semibold">{selected.barcode || '-'}</p></div>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Classification</h3>
                                        <dl className="space-y-2 text-sm">
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">Type</dt><dd>{selected.product_type?.product_type_name || selected.productType?.product_type_name || '-'}</dd></div>
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">Category</dt><dd>{selected.category?.category_name || '-'}</dd></div>
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">Origin</dt><dd>{selected.country_of_origin?.country_name || selected.countryOfOrigin?.country_name || '-'}</dd></div>
                                        </dl>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Dimensions & Weight</h3>
                                        <dl className="space-y-2 text-sm">
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">Size</dt><dd>{selected.length || '-'} x {selected.breadth || '-'} x {selected.height || '-'} {selected.dimension_unit || ''}</dd></div>
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">Net / Gross</dt><dd>{selected.net_weight || '-'} / {selected.gross_weight || '-'} {selected.weight_unit || ''}</dd></div>
                                            <div className="flex justify-between gap-3"><dt className="text-slate-500">CBM CM</dt><dd>{selected.cbm_cm || '-'}</dd></div>
                                        </dl>
                                    </div>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Materials</h3>
                                        <div className="flex flex-wrap gap-2">{(selected.materials || []).map((item) => <span key={item.id} className="kt-badge kt-badge-outline border-slate-200 bg-slate-50 text-slate-600">{item.material_name}</span>)}{!selected.materials?.length && <span className="text-sm text-slate-500">No materials linked</span>}</div>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Ranges & Collections</h3>
                                        <div className="space-y-2 text-sm">
                                            <p><span className="text-slate-500">Ranges:</span> {(selected.ranges || []).map((item) => item.range_name).join(', ') || '-'}</p>
                                            <p><span className="text-slate-500">Collections:</span> {(selected.collections || []).map((item) => item.collection_name).join(', ') || '-'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="rounded-lg border border-slate-200 p-4">
                                    <h3 className="mb-3 font-semibold text-slate-950">Pricing</h3>
                                    <div className="grid gap-3 md:grid-cols-3">{(selected.prices || []).map((price) => <div key={price.id} className="rounded-md bg-slate-50 p-3 text-sm"><span className="font-semibold">{price.currency?.currency_code}</span> {price.price}</div>)}{!selected.prices?.length && <p className="text-sm text-slate-500">No prices added</p>}</div>
                                </div>
                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Documents</h3>
                                        <div className="space-y-2">{(selected.documents || []).map((doc) => <a key={doc.id} className="flex items-center gap-2 text-sm text-brand-600" href={doc.file_url} target="_blank" rel="noreferrer"><FileText size={16} />{doc.document_name || 'Document'}</a>)}{!selected.documents?.length && <span className="text-sm text-slate-500">No documents uploaded</span>}</div>
                                    </div>
                                    <div className="rounded-lg border border-slate-200 p-4">
                                        <h3 className="mb-3 font-semibold text-slate-950">Videos</h3>
                                        <div className="space-y-2">{(selected.videos || []).map((video) => <video key={video.id} className="w-full rounded-md" src={video.file_url} controls />)}{!selected.videos?.length && <span className="text-sm text-slate-500">No videos uploaded</span>}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            )}
            {zoomImage && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4">
                    <button className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition hover:bg-white/20" onClick={() => setZoomImage(null)} type="button" title="Close enlarged image">
                        <X size={22} />
                    </button>
                    <button className="absolute inset-0 cursor-zoom-out" onClick={() => setZoomImage(null)} type="button" aria-label="Close enlarged image" />
                    <img className="relative z-10 max-h-[90vh] max-w-[92vw] rounded-lg object-contain shadow-2xl" src={zoomImage.file_url} alt={selected?.product_name || 'Product image'} />
                </div>
            )}
        </div>
    );
}
