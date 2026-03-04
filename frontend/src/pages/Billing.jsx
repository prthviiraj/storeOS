import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Search, Plus, Trash2, ShoppingBag, X, ChevronRight, Receipt, User } from 'lucide-react';

export default function Billing() {
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [cart, setCart] = useState([]);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerSearch, setCustomerSearch] = useState('');
    const [customerResults, setCustomerResults] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [discount, setDiscount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [lastSale, setLastSale] = useState(null);
    const searchRef = useRef(null);

    useEffect(() => {
        api.get('/products').then(r => setProducts(r.data));
        api.get('/customers').then(r => setCustomers(r.data));
    }, []);

    // Product search
    useEffect(() => {
        if (!search.trim()) { setSearchResults([]); return; }
        const q = search.toLowerCase();
        setSearchResults(products.filter(p => p.name.toLowerCase().includes(q) || p.barcode?.includes(q)).slice(0, 7));
    }, [search, products]);

    // Customer search
    useEffect(() => {
        if (!customerSearch.trim()) { setCustomerResults([]); return; }
        const q = customerSearch.toLowerCase();
        setCustomerResults(customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q)).slice(0, 5));
    }, [customerSearch, customers]);

    const addToCart = (product) => {
        setCart(prev => {
            const existing = prev.find(i => i.product._id === product._id);
            if (existing) {
                if (existing.quantity >= product.stockQuantity) { toast.error('Insufficient stock'); return prev; }
                return prev.map(i => i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i);
            }
            return [...prev, { product, quantity: 1 }];
        });
        setSearch('');
        setSearchResults([]);
    };

    const removeFromCart = (id) => setCart(prev => prev.filter(i => i.product._id !== id));
    const updateQty = (id, qty) => {
        if (qty < 1) return removeFromCart(id);
        const item = cart.find(i => i.product._id === id);
        if (qty > item.product.stockQuantity) { toast.error('Insufficient stock'); return; }
        setCart(prev => prev.map(i => i.product._id === id ? { ...i, quantity: qty } : i));
    };

    const subtotal = cart.reduce((s, i) => s + i.product.sellingPrice * i.quantity, 0);
    const gstTotal = cart.reduce((s, i) => s + (i.product.sellingPrice * i.product.gst / 100) * i.quantity, 0);
    const grandTotal = subtotal + gstTotal - Number(discount);

    const handleCheckout = async () => {
        if (!cart.length) { toast.error('Cart is empty'); return; }
        setLoading(true);
        try {
            const { data } = await api.post('/sales', {
                customer: selectedCustomer?._id,
                items: cart.map(i => ({ product: i.product._id, quantity: i.quantity })),
                discount: Number(discount),
                paymentMethod,
            });
            setLastSale(data);
            setCart([]);
            setSelectedCustomer(null);
            setCustomerSearch('');
            setDiscount(0);
            setSearch('');
            api.get('/products').then(r => setProducts(r.data));
            toast.success(`Sale recorded! Invoice: ${data.invoiceNumber}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Checkout failed');
        } finally { setLoading(false); }
    };

    const downloadInvoice = async (id) => {
        window.open(`/api/sales/${id}/invoice`, '_blank');
    };

    return (
        <div>
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Billing</h1>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>Create new sales and generate invoices</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: '1.25rem', alignItems: 'start' }}>
                {/* Left: Product search + Cart */}
                <div>
                    {/* Product Search */}
                    <div className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>Search Products</h3>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input ref={searchRef} className="input" style={{ paddingLeft: '2.4rem' }} placeholder="Search by name or barcode..." value={search} onChange={e => setSearch(e.target.value)} />
                        </div>
                        {searchResults.length > 0 && (
                            <div style={{ border: '1px solid var(--color-border)', borderRadius: 10, marginTop: '0.5rem', overflow: 'hidden' }}>
                                {searchResults.map((p, i) => (
                                    <button key={p._id} onClick={() => addToCart(p)} style={{
                                        width: '100%', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
                                        background: i % 2 === 0 ? 'var(--color-bg)' : 'var(--color-surface)',
                                        border: 'none', cursor: 'pointer', textAlign: 'left',
                                        borderBottom: i < searchResults.length - 1 ? '1px solid var(--color-border)' : 'none',
                                        transition: 'background 0.15s',
                                    }}>
                                        <div style={{ width: 36, height: 36, borderRadius: 8, background: '#0F766E18', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                            <ShoppingBag size={16} color="#0F766E" />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-text)' }}>{p.name}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{p.category?.name} · Stock: {p.stockQuantity}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ fontFamily: 'Space Grotesk', fontWeight: 700, color: '#0F766E' }}>₹{p.sellingPrice}</p>
                                            <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>+{p.gst}% GST</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Cart */}
                    <div className="card" style={{ padding: '1.25rem' }}>
                        <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>Cart ({cart.length} items)</h3>
                        {cart.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                                <ShoppingBag size={40} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
                                <p>Cart is empty. Search for products to add.</p>
                            </div>
                        ) : (
                            <div>
                                {cart.map(item => (
                                    <div key={item.product._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border)' }}>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ fontSize: '0.875rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.product.name}</p>
                                            <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>₹{item.product.sellingPrice} × {item.quantity} = ₹{(item.product.sellingPrice * item.quantity).toFixed(2)}</p>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                            <button onClick={() => updateQty(item.product._id, item.quantity - 1)} className="btn-secondary" style={{ padding: '0.2rem 0.5rem', minWidth: 28 }}>−</button>
                                            <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                                            <button onClick={() => updateQty(item.product._id, item.quantity + 1)} className="btn-secondary" style={{ padding: '0.2rem 0.5rem', minWidth: 28 }}>+</button>
                                        </div>
                                        <button onClick={() => removeFromCart(item.product._id)} className="btn-danger" style={{ padding: '0.3rem 0.5rem' }}><Trash2 size={13} /></button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Order Summary */}
                <div className="card" style={{ padding: '1.25rem', position: 'sticky', top: 80 }}>
                    <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '1rem' }}>Order Summary</h3>

                    {/* Customer select */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label className="label">Customer (optional)</label>
                        {selectedCustomer ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.9rem', background: 'rgba(15,118,110,0.08)', borderRadius: 10, border: '1px solid rgba(15,118,110,0.2)' }}>
                                <User size={16} color="#0F766E" />
                                <div style={{ flex: 1 }}>
                                    <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#0F766E' }}>{selectedCustomer.name}</p>
                                    <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{selectedCustomer.phone} · {selectedCustomer.loyaltyPoints} pts</p>
                                </div>
                                <button onClick={() => { setSelectedCustomer(null); setCustomerSearch(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)' }}><X size={14} /></button>
                            </div>
                        ) : (
                            <div style={{ position: 'relative' }}>
                                <input className="input" placeholder="Search customer..." value={customerSearch} onChange={e => setCustomerSearch(e.target.value)} />
                                {customerResults.length > 0 && (
                                    <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 4, border: '1px solid var(--color-border)', borderRadius: 10, background: 'var(--color-surface)', zIndex: 10, overflow: 'hidden' }}>
                                        {customerResults.map(c => (
                                            <button key={c._id} onClick={() => { setSelectedCustomer(c); setCustomerSearch(''); setCustomerResults([]); }} style={{ width: '100%', padding: '0.6rem 0.9rem', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', display: 'block' }}>
                                                <p style={{ fontSize: '0.8rem', fontWeight: 500 }}>{c.name}</p>
                                                <p style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>{c.phone}</p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Payment method */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label className="label">Payment Method</label>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.4rem' }}>
                            {['cash', 'card', 'upi'].map(m => (
                                <button key={m} onClick={() => setPaymentMethod(m)} style={{
                                    padding: '0.5rem', borderRadius: 8, border: '1px solid',
                                    background: paymentMethod === m ? 'rgba(15,118,110,0.1)' : 'transparent',
                                    borderColor: paymentMethod === m ? '#0F766E' : 'var(--color-border)',
                                    color: paymentMethod === m ? '#0F766E' : 'var(--color-text-muted)',
                                    cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase',
                                    transition: 'all 0.15s',
                                }}>
                                    {m}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Discount */}
                    <div style={{ marginBottom: '1rem' }}>
                        <label className="label">Discount (₹)</label>
                        <input className="input" type="number" min="0" value={discount} onChange={e => setDiscount(e.target.value)} placeholder="0" />
                    </div>

                    {/* Totals */}
                    <div style={{ background: 'var(--color-bg)', borderRadius: 10, padding: '0.9rem', marginBottom: '1rem' }}>
                        {[
                            { label: 'Subtotal', value: `₹${subtotal.toFixed(2)}` },
                            { label: 'GST', value: `₹${gstTotal.toFixed(2)}` },
                            { label: 'Discount', value: `-₹${Number(discount).toFixed(2)}`, color: '#DC2626' },
                        ].map(({ label, value, color }) => (
                            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.85rem' }}>
                                <span style={{ color: 'var(--color-text-muted)' }}>{label}</span>
                                <span style={{ fontFamily: 'Space Grotesk', color: color || 'var(--color-text)' }}>{value}</span>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid var(--color-border)' }}>
                            <span style={{ fontWeight: 700, fontSize: '1rem' }}>Grand Total</span>
                            <span style={{ fontFamily: 'Space Grotesk', fontWeight: 700, fontSize: '1.1rem', color: '#0F766E' }}>₹{grandTotal.toFixed(2)}</span>
                        </div>
                    </div>

                    <button className="btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '0.9rem', fontSize: '1rem' }} onClick={handleCheckout} disabled={loading || !cart.length}>
                        {loading ? 'Processing...' : <><Receipt size={18} /> Complete Sale</>}
                    </button>

                    {/* Last invoice download */}
                    {lastSale && (
                        <div style={{ marginTop: '0.75rem', padding: '0.75rem', background: '#DCFCE7', borderRadius: 10, border: '1px solid #16A34A' }}>
                            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#16A34A', marginBottom: '0.4rem' }}>✅ Sale #{lastSale.invoiceNumber} created!</p>
                            <button onClick={() => downloadInvoice(lastSale._id)} className="btn-secondary" style={{ width: '100%', justifyContent: 'center', fontSize: '0.8rem' }}>
                                Download PDF Invoice
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
