import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Download, BarChart2, FileText, Calendar } from 'lucide-react';

export default function Reports() {
    const [monthly, setMonthly] = useState([]);
    const [sales, setSales] = useState([]);
    const [startDate, setStartDate] = useState(() => {
        const d = new Date(); d.setMonth(d.getMonth() - 1);
        return d.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState(() => new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/sales/report/monthly?months=6').then(r => setMonthly(r.data));
        loadSales();
    }, []);

    const loadSales = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/sales', { params: { startDate, endDate, limit: 100 } });
            setSales(data);
        } finally { setLoading(false); }
    };

    const handleExport = (type) => {
        const params = new URLSearchParams({ startDate, endDate });
        const token = localStorage.getItem('token');
        fetch(`/api/reports/export/${type}?${params}`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.blob())
            .then(blob => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url; a.download = `${type}-report.xlsx`; a.click();
                URL.revokeObjectURL(url);
                toast.success(`${type} report exported!`);
            }).catch(() => toast.error('Export failed'));
    };

    const chartData = monthly.map(m => ({
        name: new Date(m._id.year, m._id.month - 1).toLocaleString('default', { month: 'short', year: '2-digit' }),
        revenue: Math.round(m.revenue),
        profit: Math.round(m.profit),
        count: m.count,
    }));

    const totalRevenue = sales.reduce((s, sale) => s + sale.grandTotal, 0);
    const totalGst = sales.reduce((s, sale) => s + sale.gstTotal, 0);

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Reports & Analytics</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Analyse performance and export data</p>
            </div>

            {/* Date range + export */}
            <div className="card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <Calendar size={18} color="var(--color-text-muted)" />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label className="label" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>From:</label>
                    <input type="date" className="input" style={{ width: 160 }} value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <label className="label" style={{ marginBottom: 0, whiteSpace: 'nowrap' }}>To:</label>
                    <input type="date" className="input" style={{ width: 160 }} value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
                <button className="btn-primary" onClick={loadSales}>Apply Filter</button>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleExport('sales')} className="btn-secondary"><Download size={15} /> Export Sales</button>
                    <button onClick={() => handleExport('inventory')} className="btn-secondary"><Download size={15} /> Export Inventory</button>
                </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
                {[
                    { label: 'Total Sales', value: sales.length, unit: 'transactions' },
                    { label: 'Revenue', value: `₹${totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, unit: 'in period' },
                    { label: 'GST Collected', value: `₹${totalGst.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, unit: 'in period' },
                    { label: 'Avg Sale', value: sales.length ? `₹${(totalRevenue / sales.length).toFixed(0)}` : '₹0', unit: 'per transaction' },
                ].map(({ label, value, unit }) => (
                    <div key={label} className="card" style={{ padding: '1.1rem' }}>
                        <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.3rem' }}>{label}</p>
                        <p style={{ fontFamily: 'Space Grotesk', fontSize: '1.4rem', fontWeight: 700, color: '#0F766E' }}>{value}</p>
                        <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{unit}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div className="card" style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>Monthly Revenue (6 months)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                            <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']} contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10 }} />
                            <Bar dataKey="revenue" fill="#0F766E" radius={[4, 4, 0, 0]} name="Revenue" />
                            <Bar dataKey="profit" fill="#F97316" radius={[4, 4, 0, 0]} name="Profit" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card" style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>Sales Count Trend</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10 }} />
                            <Line type="monotone" dataKey="count" stroke="#F97316" strokeWidth={2.5} dot={{ r: 4, fill: '#F97316' }} name="Sales" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Recent sales table */}
            <div className="card" style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>Sales in Period ({sales.length})</h3>
                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr><th>Invoice</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Total</th></tr>
                        </thead>
                        <tbody>
                            {loading ? Array(5).fill(0).map((_, i) => (
                                <tr key={i}>{Array(6).fill(0).map((_, j) => <td key={j}><div className="skeleton" style={{ height: 16 }} /></td>)}</tr>
                            )) : sales.slice(0, 20).map(s => (
                                <tr key={s._id}>
                                    <td style={{ fontFamily: 'Space Grotesk', fontSize: '0.8rem', fontWeight: 600, color: '#0F766E' }}>{s.invoiceNumber}</td>
                                    <td style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{new Date(s.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</td>
                                    <td style={{ fontSize: '0.8rem' }}>{s.customer?.name || 'Walk-in'}</td>
                                    <td style={{ fontSize: '0.8rem' }}>{s.items.length}</td>
                                    <td><span className="badge badge-info">{s.paymentMethod.toUpperCase()}</span></td>
                                    <td style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: '#0F766E' }}>₹{s.grandTotal.toLocaleString('en-IN')}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!loading && sales.length === 0 && <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>No sales in selected period</div>}
                </div>
            </div>
        </div>
    );
}
