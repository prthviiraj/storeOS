import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchProducts, fetchLowStock, createProduct, updateProduct, deleteProduct, restockProduct } from '../redux/slices/productSlice';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Search, RefreshCw, Package, Edit2, Trash2, X, LayoutGrid, List } from 'lucide-react';

const EMPTY_FORM = { name: '', barcode: '', category: '', supplier: '', buyingPrice: '', sellingPrice: '', gst: '18', stockQuantity: '', lowStockThreshold: '10', expiryDate: '', batchNumber: '', image: '' };

export default function Inventory() {
    const dispatch = useDispatch();
    const { items, lowStock, loading } = useSelector(s => s.products);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [search, setSearch] = useState('');
    const [filterCat, setFilterCat] = useState('');
    const [view, setView] = useState('table');
    const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'restock'
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);
    const [restockQty, setRestockQty] = useState('');
    const [restockNote, setRestockNote] = useState('');

    useEffect(() => {
        dispatch(fetchProducts());
        dispatch(fetchLowStock());
        api.get('/categories').then(r => setCategories(r.data));
        api.get('/suppliers').then(r => setSuppliers(r.data));
    }, [dispatch]);

    const filtered = items.filter(p =>
        (!search || p.name.toLowerCase().includes(search.toLowerCase()) || p.barcode?.includes(search)) &&
        (!filterCat || p.category?._id === filterCat)
    );

    const openAdd = () => { setForm(EMPTY_FORM); setSelected(null); setModal('add'); };
    const openEdit = (p) => {
        setSelected(p);
        setForm({
            name: p.name, barcode: p.barcode || '', category: p.category?._id || '', supplier: p.supplier?._id || '',
            buyingPrice: p.buyingPrice, sellingPrice: p.sellingPrice, gst: p.gst, stockQuantity: p.stockQuantity,
            lowStockThreshold: p.lowStockThreshold, expiryDate: p.expiryDate ? p.expiryDate.split('T')[0] : '',
            batchNumber: p.batchNumber || '', image: p.image || '',
        });
        setModal('edit');
    };
    const openRestock = (p) => { setSelected(p); setRestockQty(''); setRestockNote(''); setModal('restock'); };

    const handleSave = async () => {
        try {
            if (modal === 'add') {
                await dispatch(createProduct(form)).unwrap();
                toast.success('Product created!');
            } else {
                await dispatch(updateProduct({ id: selected._id, data: form })).unwrap();
                toast.success('Product updated!');
            }
            dispatch(fetchLowStock());
            setModal(null);
        } catch (e) { toast.error(e || 'Error saving product'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this product?')) return;
        await dispatch(deleteProduct(id)).unwrap();
        toast.success('Product deleted');
    };

    const handleRestock = async () => {
        try {
            await dispatch(restockProduct({ id: selected._id, quantity: Number(restockQty), note: restockNote })).unwrap();
            dispatch(fetchLowStock());
            toast.success(`Restocked ${restockQty} units!`);
            setModal(null);
        } catch (e) { toast.error('Restock failed'); }
    };

    const getStatusBadge = (p) => {
        if (p.stockQuantity <= p.lowStockThreshold) return <span className="badge badge-warning">Low Stock</span>;
        const daysToExpiry = p.expiryDate ? Math.ceil((new Date(p.expiryDate) - new Date()) / 86400000) : null;
        if (daysToExpiry !== null && daysToExpiry <= 30) return <span className="badge badge-error">Expiring {daysToExpiry}d</span>;
        return <span className="badge badge-success">OK</span>;
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Inventory</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{items.length} products · {lowStock.length} low stock</p>
                </div>
                <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add Product</button>
            </div>

            {/* Filters */}
            <div className="card" style={{ padding: '1rem', marginBottom: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: '1 1 200px' }}>
                    <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                    <input className="input" style={{ paddingLeft: '2.2rem' }} placeholder="Search products or barcode..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="input" style={{ flex: '0 0 160px' }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                    <button onClick={() => setView('table')} className={view === 'table' ? 'btn-primary' : 'btn-secondary'} style={{ padding: '0.5rem 0.75rem' }}><List size={16} /></button>
                    <button onClick={() => setView('grid')} className={view === 'grid' ? 'btn-primary' : 'btn-secondary'} style={{ padding: '0.5rem 0.75rem' }}><LayoutGrid size={16} /></button>
                </div>
            </div>

            {/* Table view */}
            {view === 'table' && (
                <div className="table-wrapper card">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th><th>Category</th><th>Stock</th>
                                <th>Buying</th><th>Selling</th><th>GST</th>
                                <th>Status</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? Array(5).fill(0).map((_, i) => (
                                <tr key={i}>{Array(8).fill(0).map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
                            )) : filtered.map(p => (
                                <tr key={p._id}>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{p.name}</div>
                                        {p.barcode && <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{p.barcode}</div>}
                                    </td>
                                    <td style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem' }}>{p.category?.name || '—'}</td>
                                    <td><span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>{p.stockQuantity}</span></td>
                                    <td style={{ fontFamily: 'Space Grotesk' }}>₹{p.buyingPrice}</td>
                                    <td style={{ fontFamily: 'Space Grotesk', color: '#0F766E', fontWeight: 600 }}>₹{p.sellingPrice}</td>
                                    <td>{p.gst}%</td>
                                    <td>{getStatusBadge(p)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                                            <button onClick={() => openRestock(p)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }} title="Restock"><RefreshCw size={13} /></button>
                                            <button onClick={() => openEdit(p)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}><Edit2 size={13} /></button>
                                            <button onClick={() => handleDelete(p._id)} className="btn-danger" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}><Trash2 size={13} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!loading && filtered.length === 0 && (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No products found</div>
                    )}
                </div>
            )}

            {/* Grid view */}
            {view === 'grid' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
                    {filtered.map(p => (
                        <motion.div key={p._id} whileHover={{ y: -3 }} className="card" style={{ padding: '1rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #0F766E22, #0F766E44)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Package size={20} color="#0F766E" />
                                </div>
                                {getStatusBadge(p)}
                            </div>
                            <h3 style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '0.25rem' }}>{p.name}</h3>
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>{p.category?.name}</p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                <div>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>Stock</p>
                                    <p style={{ fontFamily: 'Space Grotesk', fontWeight: 700 }}>{p.stockQuantity}</p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)' }}>Price</p>
                                    <p style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: '#0F766E' }}>₹{p.sellingPrice}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.4rem' }}>
                                <button onClick={() => openRestock(p)} className="btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem', justifyContent: 'center' }}><RefreshCw size={13} /></button>
                                <button onClick={() => openEdit(p)} className="btn-secondary" style={{ flex: 1, padding: '0.4rem', fontSize: '0.75rem', justifyContent: 'center' }}><Edit2 size={13} /></button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Add/Edit Modal */}
            <AnimatePresence>
                {(modal === 'add' || modal === 'edit') && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
                        <motion.div className="modal-box" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{modal === 'add' ? 'Add New Product' : 'Edit Product'}</h2>
                                <button onClick={() => setModal(null)} className="btn-secondary" style={{ padding: '0.3rem 0.5rem' }}><X size={16} /></button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                {[
                                    { label: 'Product Name *', key: 'name', col: '1/-1' },
                                    { label: 'Barcode', key: 'barcode' },
                                    { label: 'Batch Number', key: 'batchNumber' },
                                    { label: 'Buying Price *', key: 'buyingPrice', type: 'number' },
                                    { label: 'Selling Price *', key: 'sellingPrice', type: 'number' },
                                    { label: 'GST %', key: 'gst', type: 'number' },
                                    { label: 'Stock Quantity *', key: 'stockQuantity', type: 'number' },
                                    { label: 'Low Stock Threshold', key: 'lowStockThreshold', type: 'number' },
                                    { label: 'Expiry Date', key: 'expiryDate', type: 'date' },
                                    { label: 'Image URL', key: 'image', col: '1/-1' },
                                ].map(({ label, key, type = 'text', col }) => (
                                    <div key={key} style={{ gridColumn: col }}>
                                        <label className="label">{label}</label>
                                        <input className="input" type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                                    </div>
                                ))}
                                <div>
                                    <label className="label">Category</label>
                                    <select className="input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                                        <option value="">Select category</option>
                                        {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="label">Supplier</label>
                                    <select className="input" value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))}>
                                        <option value="">Select supplier</option>
                                        {suppliers.map(s => <option key={s._id} value={s._id}>{s.supplierName}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
                                <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button className="btn-primary" onClick={handleSave}>{modal === 'add' ? 'Create Product' : 'Save Changes'}</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Restock Modal */}
            <AnimatePresence>
                {modal === 'restock' && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
                        <motion.div className="modal-box" style={{ maxWidth: 380 }} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Restock Product</h2>
                                <button onClick={() => setModal(null)} className="btn-secondary" style={{ padding: '0.3rem 0.5rem' }}><X size={16} /></button>
                            </div>
                            <div style={{ background: 'var(--color-bg)', padding: '0.75rem 1rem', borderRadius: 10, marginBottom: '1rem' }}>
                                <p style={{ fontWeight: 600 }}>{selected?.name}</p>
                                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Current stock: <strong style={{ color: '#D97706' }}>{selected?.stockQuantity}</strong> units</p>
                            </div>
                            <div style={{ marginBottom: '0.75rem' }}>
                                <label className="label">Quantity to Add *</label>
                                <input className="input" type="number" min="1" value={restockQty} onChange={e => setRestockQty(e.target.value)} placeholder="e.g. 50" />
                            </div>
                            <div style={{ marginBottom: '1.25rem' }}>
                                <label className="label">Note</label>
                                <input className="input" value={restockNote} onChange={e => setRestockNote(e.target.value)} placeholder="e.g. Monthly restock from vendor" />
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                                <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button className="btn-primary" onClick={handleRestock} disabled={!restockQty}><RefreshCw size={15} /> Restock</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
