import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { TrendingUp, ShoppingBag, Package, AlertTriangle, Clock, ArrowUpRight } from 'lucide-react';

const StatCard = ({ label, value, sub, icon: Icon, color, trend }) => (
    <motion.div whileHover={{ y: -3 }} className="card" style={{ padding: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
                <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginBottom: '0.4rem', fontWeight: 500 }}>{label}</p>
                <h2 style={{ fontFamily: 'Space Grotesk', fontSize: '1.75rem', fontWeight: 700, color }}>{value}</h2>
                {sub && <p style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{sub}</p>}
            </div>
            <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: `${color}18`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
                <Icon size={22} color={color} />
            </div>
        </div>
        {trend && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.75rem', fontSize: '0.78rem', color: '#16A34A' }}>
                <ArrowUpRight size={13} /> <span>{trend}</span>
            </div>
        )}
    </motion.div>
);

const Skeleton = ({ h = 20 }) => <div className="skeleton" style={{ height: h, borderRadius: 8, marginBottom: 8 }} />;

export default function Dashboard() {
    const [stats, setStats] = useState(null);
    const [monthly, setMonthly] = useState([]);
    const [lowStock, setLowStock] = useState([]);
    const [expiring, setExpiring] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const [statsRes, monthlyRes, lowRes, expRes] = await Promise.all([
                    api.get('/sales/stats'),
                    api.get('/sales/report/monthly'),
                    api.get('/products/low-stock'),
                    api.get('/products/expiring'),
                ]);
                setStats(statsRes.data);
                setMonthly(monthlyRes.data);
                setLowStock(lowRes.data);
                setExpiring(expRes.data);
            } catch (e) { console.error(e); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    const chartData = monthly.map(m => ({
        name: new Date(m._id.year, m._id.month - 1).toLocaleString('default', { month: 'short' }),
        revenue: Math.round(m.revenue),
        profit: Math.round(m.profit),
    }));

    const fmt = n => n >= 100000
        ? `₹${(n / 100000).toFixed(1)}L`
        : n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>Dashboard</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Welcome back! Here's what's happening today.</p>
            </div>

            {/* KPI Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {loading ? Array(4).fill(0).map((_, i) => (
                    <div key={i} className="card" style={{ padding: '1.25rem' }}>
                        <Skeleton h={14} /> <Skeleton h={32} /> <Skeleton h={12} />
                    </div>
                )) : <>
                    <StatCard label="Today's Revenue" value={fmt(stats?.today?.revenue || 0)} sub={`${stats?.today?.count || 0} transactions`} icon={TrendingUp} color="#0F766E" trend="Live" />
                    <StatCard label="Total Revenue" value={fmt(stats?.total?.revenue || 0)} sub={`${stats?.total?.count || 0} all-time sales`} icon={ShoppingBag} color="#F97316" />
                    <StatCard label="Low Stock Items" value={lowStock.length} sub="Need restocking" icon={Package} color="#D97706" />
                    <StatCard label="Expiring Soon" value={expiring.length} sub="Within 30 days" icon={Clock} color="#DC2626" />
                </>}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div className="card" style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>Revenue & Profit Trend</h3>
                    {loading ? <Skeleton h={220} /> : (
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="gTeal" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0F766E" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#0F766E" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="gOrange" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#F97316" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                                <Tooltip formatter={v => [`₹${v.toLocaleString('en-IN')}`, '']} contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 10 }} />
                                <Area type="monotone" dataKey="revenue" stroke="#0F766E" strokeWidth={2} fill="url(#gTeal)" name="Revenue" />
                                <Area type="monotone" dataKey="profit" stroke="#F97316" strokeWidth={2} fill="url(#gOrange)" name="Profit" />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Top Products */}
                <div className="card" style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '1rem' }}>Top Products</h3>
                    {loading ? Array(5).fill(0).map((_, i) => <Skeleton key={i} h={40} />) :
                        stats?.topProducts?.length ? stats.topProducts.map((p, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0', borderBottom: i < 4 ? '1px solid var(--color-border)' : 'none' }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                                    background: `hsl(${i * 40 + 170}, 60%, 90%)`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '0.7rem', fontWeight: 700, color: `hsl(${i * 40 + 170}, 60%, 35%)`,
                                }}>
                                    {i + 1}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{p.totalSold} sold</p>
                                </div>
                                <span style={{ fontFamily: 'Space Grotesk', fontSize: '0.8rem', fontWeight: 600, color: '#0F766E' }}>₹{p.revenue?.toLocaleString('en-IN')}</span>
                            </div>
                        )) : <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No sales data yet</p>
                    }
                </div>
            </div>

            {/* Alerts */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {/* Low Stock */}
                <div className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <Package size={16} color="#D97706" />
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Low Stock Alerts</h3>
                        {lowStock.length > 0 && <span className="badge badge-warning" style={{ marginLeft: 'auto' }}>{lowStock.length}</span>}
                    </div>
                    {loading ? Array(3).fill(0).map((_, i) => <Skeleton key={i} h={36} />) :
                        lowStock.length === 0 ? (
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>✅ All stocks are healthy</p>
                        ) : lowStock.slice(0, 6).map(p => (
                            <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                                    <p style={{ fontSize: '0.7rem', color: '#D97706' }}>{p.category?.name}</p>
                                </div>
                                <span className="badge badge-warning">{p.stockQuantity} left</span>
                            </div>
                        ))
                    }
                </div>

                {/* Expiring */}
                <div className="card" style={{ padding: '1.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                        <AlertTriangle size={16} color="#DC2626" />
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Expiry Alerts</h3>
                        {expiring.length > 0 && <span className="badge badge-error" style={{ marginLeft: 'auto' }}>{expiring.length}</span>}
                    </div>
                    {loading ? Array(3).fill(0).map((_, i) => <Skeleton key={i} h={36} />) :
                        expiring.length === 0 ? (
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>✅ No products expiring soon</p>
                        ) : expiring.slice(0, 6).map(p => {
                            const days = Math.ceil((new Date(p.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
                            return (
                                <div key={p._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.5rem 0', borderBottom: '1px solid var(--color-border)' }}>
                                    <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontSize: '0.8rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</p>
                                        <p style={{ fontSize: '0.7rem', color: '#DC2626' }}>Expires in {days} days</p>
                                    </div>
                                    <span className="badge badge-error">{new Date(p.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                                </div>
                            );
                        })
                    }
                </div>
            </div>
        </div>
    );
}
