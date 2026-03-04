import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Edit2, X, Users, Phone, Mail, Briefcase } from 'lucide-react';

const EMPTY = { firstName: '', lastName: '', phone: '', email: '', address: '', salary: '', role: '', department: '', joiningDate: '', isActive: true };

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(null);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState(EMPTY);

    const load = () => {
        setLoading(true);
        api.get('/employees').then(r => { setEmployees(r.data); setLoading(false); });
    };

    useEffect(load, []);

    const openAdd = () => { setForm(EMPTY); setSelected(null); setModal('add'); };
    const openEdit = (e) => {
        setSelected(e);
        setForm({ firstName: e.firstName, lastName: e.lastName, phone: e.phone, email: e.email || '', address: e.address || '', salary: e.salary, role: e.role, department: e.department || '', joiningDate: e.joiningDate ? e.joiningDate.split('T')[0] : '', isActive: e.isActive });
        setModal('edit');
    };

    const handleSave = async () => {
        try {
            if (modal === 'add') { await api.post('/employees', form); toast.success('Employee added!'); }
            else { await api.put(`/employees/${selected._id}`, form); toast.success('Employee updated!'); }
            load(); setModal(null);
        } catch (e) { toast.error(e.response?.data?.message || 'Error saving employee'); }
    };

    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Employees</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{employees.filter(e => e.isActive).length} active · {employees.length} total</p>
                </div>
                <button className="btn-primary" onClick={openAdd}><Plus size={16} /> Add Employee</button>
            </div>

            <div className="table-wrapper card">
                <table>
                    <thead>
                        <tr>
                            <th>Employee</th><th>Role</th><th>Department</th>
                            <th>Phone</th><th>Salary</th><th>Joined</th>
                            <th>Status</th><th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? Array(4).fill(0).map((_, i) => (
                            <tr key={i}>{Array(8).fill(0).map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
                        )) : employees.map(emp => (
                            <tr key={emp._id}>
                                <td>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <div style={{
                                            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                                            background: `hsl(${emp.firstName.charCodeAt(0) * 15}, 60%, 85%)`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            fontWeight: 700, fontSize: '0.85rem',
                                            color: `hsl(${emp.firstName.charCodeAt(0) * 15}, 60%, 35%)`,
                                        }}>
                                            {emp.firstName[0]}{emp.lastName[0]}
                                        </div>
                                        <div>
                                            <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{emp.firstName} {emp.lastName}</p>
                                            <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{emp.email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ fontSize: '0.85rem' }}>{emp.role}</td>
                                <td style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{emp.department || '—'}</td>
                                <td style={{ fontSize: '0.85rem' }}>{emp.phone}</td>
                                <td><span style={{ fontFamily: 'Space Grotesk', fontWeight: 600 }}>₹{emp.salary?.toLocaleString('en-IN')}</span></td>
                                <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{emp.joiningDate ? new Date(emp.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}</td>
                                <td><span className={`badge ${emp.isActive ? 'badge-success' : 'badge-error'}`}>{emp.isActive ? 'Active' : 'Inactive'}</span></td>
                                <td>
                                    <button onClick={() => openEdit(emp)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem' }}><Edit2 size={13} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!loading && employees.length === 0 && (
                    <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No employees found</div>
                )}
            </div>

            <AnimatePresence>
                {modal && (
                    <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && setModal(null)}>
                        <motion.div className="modal-box" initial={{ scale: 0.95, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                                <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{modal === 'add' ? 'Add Employee' : 'Edit Employee'}</h2>
                                <button onClick={() => setModal(null)} className="btn-secondary" style={{ padding: '0.3rem 0.5rem' }}><X size={16} /></button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                                {[
                                    { label: 'First Name *', key: 'firstName' },
                                    { label: 'Last Name *', key: 'lastName' },
                                    { label: 'Phone *', key: 'phone' },
                                    { label: 'Email', key: 'email' },
                                    { label: 'Role *', key: 'role' },
                                    { label: 'Department', key: 'department' },
                                    { label: 'Salary (₹) *', key: 'salary', type: 'number' },
                                    { label: 'Joining Date', key: 'joiningDate', type: 'date' },
                                    { label: 'Address', key: 'address', col: '1/-1' },
                                ].map(({ label, key, type = 'text', col }) => (
                                    <div key={key} style={{ gridColumn: col }}>
                                        <label className="label">{label}</label>
                                        <input className="input" type={type} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} />
                                    </div>
                                ))}
                                {modal === 'edit' && (
                                    <div style={{ gridColumn: '1/-1', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                        <input type="checkbox" id="isActive" checked={form.isActive} onChange={e => setForm(f => ({ ...f, isActive: e.target.checked }))} />
                                        <label htmlFor="isActive" style={{ fontSize: '0.875rem', cursor: 'pointer' }}>Active Employee</label>
                                    </div>
                                )}
                            </div>
                            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', justifyContent: 'flex-end' }}>
                                <button className="btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button className="btn-primary" onClick={handleSave}>{modal === 'add' ? 'Add Employee' : 'Save Changes'}</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
