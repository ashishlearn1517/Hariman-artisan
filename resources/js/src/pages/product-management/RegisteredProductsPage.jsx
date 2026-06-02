import { useEffect, useState } from 'react';
import { Eye, FileText, Maximize2, Package, Search, X } from 'lucide-react';
import { fetchProduct, fetchProducts } from '@/services/productManagementService';

export function RegisteredProductsPage() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [activeImage, setActiveImage] = useState(null);
    const [zoomImage, setZoomImage] = useState(null);

    async function load(nextSearch = search) {
        const data = await fetchProducts({ search: nextSearch });
        setProducts(data.products.data || []);
    }

    useEffect(() => { load(); }, []);

    async function viewProduct(product) {
        const fullProduct = await fetchProduct(product.id);
        setSelected(fullProduct);
        setActiveImage(fullProduct.images?.[0] || null);
    }

    function closeDetail() {
        setSelected(null);
        setActiveImage(null);
        setZoomImage(null);
    }

    return (
        <div className="space-y-6">
            <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Products</p>
                    <h1 className="mt-2 text-2xl font-semibold text-slate-950">Registered</h1>
                    <p className="mt-1 text-sm text-slate-500">Read-only product catalog table with product detail view.</p>
                </div>
            </section>

            <section className="kt-card flex-col">
                <div className="kt-card-header flex-wrap">
                    <div>
                        <h2 className="kt-card-title">Registered Products</h2>
                        <p className="mt-1 text-sm text-slate-500">{products.length} product{products.length === 1 ? '' : 's'} currently visible</p>
                    </div>
                    <div className="flex w-full gap-2 sm:w-auto">
                        <div className="kt-input w-full sm:w-80">
                            <Search size={16} />
                            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products..." />
                        </div>
                        <button className="kt-btn kt-btn-outline" onClick={() => load()} type="button">Search</button>
                        <button className="kt-btn kt-btn-outline" onClick={() => { setSearch(''); load(''); }} type="button">Clear</button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="kt-table">
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>SKU</th>
                                <th>Name</th>
                                <th>Status</th>
                                <th>Active</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id}>
                                    <td>{product.product_code}</td>
                                    <td>{product.sku}</td>
                                    <td>{product.product_name}</td>
                                    <td>{product.product_status}</td>
                                    <td>{product.is_active ? 'Active' : 'Inactive'}</td>
                                    <td>
                                        <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={() => viewProduct(product)} type="button" title="View">
                                            <Eye size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && (
                                <tr>
                                    <td colSpan="6" className="text-center text-slate-500">No products found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {selected && (
                <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-slate-950/50 p-4">
                    <section className="mt-6 w-full max-w-6xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">Product Detail</p>
                                <h2 className="mt-1 text-xl font-semibold text-slate-950">{selected.product_name}</h2>
                            </div>
                            <button className="kt-btn kt-btn-outline kt-btn-icon" onClick={closeDetail} type="button" title="Close">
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
