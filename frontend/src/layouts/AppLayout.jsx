import { useState, useEffect } from 'react';
import { NavLink, useNavigate, Outlet, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../redux/slices/authSlice';
import {
    LayoutDashboard, Package, ShoppingCart, Truck, Users, BarChart2,
    LogOut, Menu, X, Moon, Sun, Store, ChevronRight, ShieldAlert
} from 'lucide-react';

// Role → allowed pages
const ROLE_PAGES = {
    admin: ['/', '/billing', '/inventory', '/suppliers', '/employees', '/reports'],
    supervisor: ['/', '/inventory', '/suppliers', '/employees', '/reports'],
    cashier: ['/', '/billing'],
    store_assistant: ['/', '/suppliers', '/inventory'],
};

const ALL_NAV = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/billing', icon: ShoppingCart, label: 'Billing' },
    { to: '/inventory', icon: Package, label: 'Inventory' },
    { to: '/suppliers', icon: Truck, label: 'Suppliers' },
    { to: '/employees', icon: Users, label: 'Employees' },
    { to: '/reports', icon: BarChart2, label: 'Reports' },
];

// Role colours for badge
const ROLE_COLOR = {
    admin: '#0F766E',
    supervisor: '#F97316',
    cashier: '#2563EB',
    store_assistant: '#7C3AED',
};

const ROLE_LABEL = {
    admin: 'Admin',
    supervisor: 'Supervisor',
    cashier: 'Cashier',
    store_assistant: 'Store Asst.',
};

export function RoleGuard({ allowedRoles, children }) {
    const { user } = useSelector(s => s.auth);
    if (!user) return null;
    if (!allowedRoles.includes(user.role)) {
        // Redirect to the first page the user is allowed to access
        const allowed = ROLE_PAGES[user.role] || ['/'];
        return <Navigate to={allowed[0]} replace />;
    }
    return children;
}

export { ROLE_PAGES };

export default function AppLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [darkMode, setDarkMode] = useState(() => localStorage.getItem('darkMode') === 'true');
    const { user } = useSelector(s => s.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        document.documentElement.classList.toggle('dark', darkMode);
        localStorage.setItem('darkMode', darkMode);
    }, [darkMode]);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/login');
    };

    // Filter nav items based on current role
    const allowedPaths = ROLE_PAGES[user?.role] || ['/'];
    const visibleNav = ALL_NAV.filter(n => allowedPaths.includes(n.to));

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-bg)' }}>
            {/* Sidebar */}
            <AnimatePresence initial={false}>
                {sidebarOpen && (
                    <motion.aside
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: 240, opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        style={{
                            position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 50,
                            background: darkMode ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.9)',
                            backdropFilter: 'blur(16px)',
                            WebkitBackdropFilter: 'blur(16px)',
                            borderRight: '1px solid var(--color-border)',
                            display: 'flex', flexDirection: 'column',
                            overflow: 'hidden',
                        }}
                    >
                        {/* Logo */}
                        <div style={{ padding: '1.5rem 1.25rem 1rem', borderBottom: '1px solid var(--color-border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <div style={{
                                    width: 36, height: 36, borderRadius: 10,
                                    background: 'linear-gradient(135deg, #0F766E, #14B8A6)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 4px 12px rgba(15,118,110,0.35)',
                                }}>
                                    <Store size={20} color="white" />
                                </div>
                                <div>
                                    <div style={{ fontFamily: 'Sora', fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-text)' }}>StoreOS</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Retail Platform</div>
                                </div>
                            </div>
                        </div>

                        {/* Nav */}
                        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
                            <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, padding: '0 0.5rem', marginBottom: '0.5rem' }}>
                                Menu
                            </div>
                            {visibleNav.map(({ to, icon: Icon, label }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={to === '/'}
                                    style={({ isActive }) => ({
                                        display: 'flex', alignItems: 'center', gap: '0.75rem',
                                        padding: '0.65rem 0.75rem', borderRadius: 10, marginBottom: '0.2rem',
                                        textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
                                        color: isActive ? '#0F766E' : 'var(--color-text-muted)',
                                        background: isActive ? 'rgba(15,118,110,0.1)' : 'transparent',
                                        border: isActive ? '1px solid rgba(15,118,110,0.2)' : '1px solid transparent',
                                        transition: 'all 0.2s ease',
                                    })}
                                >
                                    {({ isActive }) => (
                                        <>
                                            <Icon size={18} />
                                            <span>{label}</span>
                                            {isActive && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.6 }} />}
                                        </>
                                    )}
                                </NavLink>
                            ))}
                        </nav>

                        {/* User footer */}
                        <div style={{ padding: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '0.75rem',
                                padding: '0.6rem 0.75rem', borderRadius: 10,
                                background: 'var(--color-bg)',
                            }}>
                                <div style={{
                                    width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                                    background: `linear-gradient(135deg, ${ROLE_COLOR[user?.role] || '#0F766E'}, #F97316)`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    color: 'white', fontWeight: 700, fontSize: '0.8rem',
                                }}>
                                    {user?.name?.[0]?.toUpperCase() || 'U'}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
                                    <div style={{ fontSize: '0.65rem', fontWeight: 700, color: ROLE_COLOR[user?.role] || '#0F766E', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {ROLE_LABEL[user?.role] || user?.role}
                                    </div>
                                </div>
                                <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-muted)', padding: 4 }}>
                                    <LogOut size={15} />
                                </button>
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>

            {/* Main content */}
            <div style={{ flex: 1, marginLeft: sidebarOpen ? 240 : 0, transition: 'margin-left 0.25s ease', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                {/* Topbar */}
                <header style={{
                    position: 'sticky', top: 0, zIndex: 40,
                    background: 'var(--color-surface)',
                    borderBottom: '1px solid var(--color-border)',
                    padding: '0 1.5rem',
                    height: 60,
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    backdropFilter: 'blur(8px)',
                }}>
                    <button onClick={() => setSidebarOpen(s => !s)} className="btn-secondary" style={{ padding: '0.4rem 0.6rem' }}>
                        {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
                    </button>

                    {/* Role badge in topbar */}
                    <div style={{
                        display: 'flex', alignItems: 'center', gap: '0.4rem',
                        padding: '0.25rem 0.75rem', borderRadius: 999,
                        background: `${ROLE_COLOR[user?.role] || '#0F766E'}18`,
                        border: `1px solid ${ROLE_COLOR[user?.role] || '#0F766E'}30`,
                    }}>
                        <ShieldAlert size={13} color={ROLE_COLOR[user?.role] || '#0F766E'} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: ROLE_COLOR[user?.role] || '#0F766E', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                            {ROLE_LABEL[user?.role] || user?.role}
                        </span>
                    </div>

                    <div style={{ flex: 1 }} />
                    <button
                        onClick={() => setDarkMode(d => !d)}
                        className="btn-secondary"
                        style={{ padding: '0.4rem 0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}
                    >
                        {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                        <span style={{ fontSize: '0.8rem' }}>{darkMode ? 'Light' : 'Dark'}</span>
                    </button>
                </header>

                {/* Page content */}
                <main style={{ flex: 1, padding: '1.5rem', overflowX: 'hidden' }}>
                    <motion.div
                        key={window.location.pathname}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25 }}
                    >
                        <Outlet />
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
