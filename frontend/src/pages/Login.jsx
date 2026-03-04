import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { loginUser, clearError } from '../redux/slices/authSlice';
import { Store, Mail, Lock, Eye, EyeOff, ArrowRight, Zap } from 'lucide-react';

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPass, setShowPass] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading, error } = useSelector(s => s.auth);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const result = await dispatch(loginUser(form));
        if (loginUser.fulfilled.match(result)) navigate('/');
    };

    return (
        <div style={{
            minHeight: '100vh', display: 'flex',
            background: 'linear-gradient(135deg, #0F172A 0%, #0F766E22 50%, #0F172A 100%)',
        }}>
            {/* Left panel */}
            <motion.div
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                    flex: '0 0 45%', display: 'flex', flexDirection: 'column',
                    justifyContent: 'center', padding: '4rem',
                    background: 'linear-gradient(160deg, #0F766E 0%, #0F172A 100%)',
                    position: 'relative', overflow: 'hidden',
                }}
            >
                {/* Decorative circles */}
                {[...Array(3)].map((_, i) => (
                    <div key={i} style={{
                        position: 'absolute',
                        width: [300, 200, 150][i], height: [300, 200, 150][i],
                        borderRadius: '50%',
                        border: `1px solid rgba(255,255,255,${[0.08, 0.06, 0.04][i]})`,
                        top: ['10%', '40%', '-10%'][i], left: ['-10%', '30%', '60%'][i],
                    }} />
                ))}

                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
                        <div style={{
                            width: 48, height: 48, borderRadius: 14,
                            background: 'rgba(255,255,255,0.15)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            border: '1px solid rgba(255,255,255,0.2)',
                        }}>
                            <Store size={26} color="white" />
                        </div>
                        <span style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: '1.5rem', color: 'white' }}>StoreOS</span>
                    </div>

                    <h1 style={{ fontFamily: 'Sora', fontSize: '2.5rem', fontWeight: 800, color: 'white', lineHeight: 1.2, marginBottom: '1rem' }}>
                        Smarter Retail<br />Operations
                    </h1>
                    <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1rem', lineHeight: 1.6, marginBottom: '2.5rem' }}>
                        The all-in-one operating system for modern departmental stores. Manage inventory, billing, suppliers, and analytics from one powerful dashboard.
                    </p>

                    {[
                        { icon: Zap, text: 'Real-time inventory tracking' },
                        { icon: Zap, text: 'Smart billing with PDF invoices' },
                        { icon: Zap, text: 'Advanced analytics & exports' },
                    ].map(({ icon: Icon, text }, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                            <div style={{
                                width: 28, height: 28, borderRadius: 8,
                                background: 'rgba(249,115,22,0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                            }}>
                                <Icon size={14} color="#F97316" />
                            </div>
                            <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>{text}</span>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Right panel — form */}
            <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '2rem', background: '#0F172A',
                }}
            >
                <div style={{ width: '100%', maxWidth: 400 }}>
                    <h2 style={{ fontFamily: 'Sora', fontSize: '1.75rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>Welcome back</h2>
                    <p style={{ color: '#64748B', marginBottom: '2rem', fontSize: '0.9rem' }}>Sign in to your StoreOS account</p>

                    {error && (
                        <div style={{
                            background: '#7F1D1D', border: '1px solid #DC2626',
                            borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1.25rem',
                            color: '#FCA5A5', fontSize: '0.875rem',
                        }}>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label className="label" style={{ color: '#94A3B8' }}>Email</label>
                            <div style={{ position: 'relative' }}>
                                <Mail size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
                                <input
                                    type="email" required placeholder="admin@storeos.com"
                                    value={form.email}
                                    onChange={e => { setForm(f => ({ ...f, email: e.target.value })); dispatch(clearError()); }}
                                    className="input"
                                    style={{ paddingLeft: '2.4rem', background: '#1E293B', borderColor: '#334155', color: 'white' }}
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: '1.75rem' }}>
                            <label className="label" style={{ color: '#94A3B8' }}>Password</label>
                            <div style={{ position: 'relative' }}>
                                <Lock size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
                                <input
                                    type={showPass ? 'text' : 'password'} required placeholder="••••••••"
                                    value={form.password}
                                    onChange={e => { setForm(f => ({ ...f, password: e.target.value })); dispatch(clearError()); }}
                                    className="input"
                                    style={{ paddingLeft: '2.4rem', paddingRight: '2.5rem', background: '#1E293B', borderColor: '#334155', color: 'white' }}
                                />
                                <button type="button" onClick={() => setShowPass(s => !s)} style={{
                                    position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                                    background: 'none', border: 'none', cursor: 'pointer', color: '#64748B',
                                }}>
                                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '0.8rem', fontSize: '0.95rem' }}>
                            {loading ? 'Signing in...' : (
                                <><span>Sign In</span><ArrowRight size={18} /></>
                            )}
                        </button>
                    </form>

                    <div style={{ marginTop: '2rem', padding: '1rem', background: '#1E293B', borderRadius: 10, border: '1px solid #334155' }}>
                        <p style={{ fontSize: '0.75rem', color: '#64748B', marginBottom: '0.5rem', fontWeight: 600 }}>DEMO CREDENTIALS</p>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Admin: <span style={{ color: '#14B8A6' }}>admin@storeos.com</span> / <span style={{ color: '#14B8A6' }}>admin123</span></p>
                        <p style={{ fontSize: '0.8rem', color: '#94A3B8' }}>Staff: <span style={{ color: '#94A3B8' }}>staff@storeos.com</span> / <span style={{ color: '#94A3B8' }}>staff123</span></p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
