import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, X, Truck, Phone, Mail, MapPin, User } from 'lucide-react';

const EMPTY = { supplierName: '', contactPerson: '', phone: '', email: '', address: '', gstNumber: '' };

export default function Suppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(EMPTY);

    const load = () => {
        setLoading(true);
        api.get('/suppliers').then(r => { setSuppliers(r.data); setLoading(false); });
    };

    useEffect(load, []);

    const openAdd = () => { setForm(EMPTY); setSelected(null); setModal('add'); };
    const openEdit = (s) => { setSelected(s); setForm({ supplierName: s.supplierName, contactPerson: s.contactPerson || '', phone: s.phone, email: s.email || '', address: s.address || '', gstNumber: s.gstNumber || '' }); setModal('edit'); };

    const handleSave = async () => {
        try {
            if (modal === 'add') { await api.post('/suppliers', form); toast.success('Supplier added!'); }
            else { await api.put(`/suppliers/${selected._id}`, form); toast.success('Supplier updated!'); }
            load(); setModal(null);
        } catch (e) { toast.error(e.response?.data?.message || 'Error'); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this supplier?')) return;
        await api.delete(`/suppliers/${id}`);
        toast.success('Supplier deleted');
        load();
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Suppliers</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{suppliers.length} suppliers registered</p>
                </div>
                <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add Supplier</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
                {loading ? Array(3).fill(0).map((_, i) => (
                    <div key={i} className="card" style={{ padding: '1.25rem' }}>
                        {[80, 14, 14, 14].map((h, j) => <div key={j} className="skeleton" style={{ height: h, marginBottom: 8, borderRadius: 8 }} />)}
                    </div>
                )) : suppliers.map(s => (
                    <motion.div key={s._id} whileHover={{ y: -3 }} className="card" style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'linear-gradient(135deg, #0F766E, #14B8A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <Truck size={22} color="white" />
                            </div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ fontWeight: 700, fontSize: '0.95rem' }}>{s.supplierName}</h3>
                                {s.contactPerson && <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{s.contactPerson}</p>}
                                {s.gstNumber && <span className="badge badge-info" style={{ marginTop: '0.3rem' }}>GST: {s.gstNumber}</span>}
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                            {s.phone && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--color-text-muted)' }}><Phone size={13} />{s.phone}</div>}
                            {s.email && <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--color-text-muted)' }}><Mail size={13} />{s.email}</div>}
                            {s.address && <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.825rem', color: 'var(--color-text-muted)' }}><MapPin size={13} style={{ flexShrink: 0, marginTop: 2 }} />{s.address}</div>}
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                            <button onClick={() => openEdit(s)} className="btn-secondary" style={{ flex: 1, justifyContent: 'center', padding: '0.5rem', fontSize: '0.8rem' }}><Edit2 size={13} /> Edit</button>
                            <button onClick={() => handleDelete(s._id)} className="btn-danger" style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem' }}><Trash2 size={13} /></button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {suppliers.length === 0 && !loading && (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                    <Truck size={48} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
                    <p>No suppliers yet. Add your first supplier.</p>
                </div>
            )}

            <AnimatePresence>
                {modal && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
                        <motion.div className="modal-box" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{modal === 'add' ? 'Add Supplier' : 'Edit Supplier'}</h2>
                                <button onClick={() => setModal(null)} className="btn-secondary" style={{ padding: '0.3rem 0.5rem' }}><X size={16} /></button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                {[
                                    { label: 'Supplier Name *', key: 'supplierName', col: '1/-1' },
                                    { label: 'Contact Person', key: 'contactPerson' },
                                    { label: 'Phone *', key: 'phone' },
                                    { label: 'Email', key: 'email' },
                                    { label: 'GST Number', key: 'gstNumber' },
                                    { label: 'Address', key: 'address', col: '1/-1' },
                                ].map(({ label, key, col }) => (
                                    <div key={key} style={{ gridColumn: col }}>
                                        <label className="label">{label}</label>
                                        <input className="input" value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={label.replace(' *', '')} />
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
                                <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button className="btn-primary" onClick={handleSave}>{modal === 'add' ? 'Add Supplier' : 'Save Changes'}</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
