import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Boxes,
  Flame,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { disconnectSocket } from '../services/socket';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: PackageSearch },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    disconnectSocket();
    await logout();
    showToast('Admin signed out.', 'info');
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <Link to="/admin" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ember-gradient shadow-ember">
            <Flame className="h-5 w-5 text-cream-50" />
          </span>
          <div>
            <span className="block font-display text-lg font-semibold leading-none text-cream-50">
              Crust &amp; Craft
            </span>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ember-400">
              <ShieldCheck className="h-3 w-3" />
              Admin Console
            </span>
          </div>
        </Link>

        <nav className="mt-8 space-y-1.5">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setDrawerOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-ember-gradient text-cream-50 shadow-ember'
                    : 'text-cream-300 hover:bg-white/[0.06] hover:text-cream-50'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/[0.08] pt-5">
        <div className="rounded-2xl bg-white/[0.04] px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-cream-100">{user?.name}</p>
          <p className="truncate text-[11px] text-cream-500">{user?.email}</p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold text-cream-400 transition hover:bg-white/[0.05] hover:text-cream-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold text-tomato-300 transition hover:bg-tomato-600/15"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-charcoal-900 text-cream-100 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/[0.07] bg-charcoal-950/80 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Topbar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/[0.07] bg-charcoal-950/90 px-4 py-3 backdrop-blur-lg lg:hidden">
        <Link to="/admin" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ember-gradient">
            <Flame className="h-4 w-4 text-cream-50" />
          </span>
          <span className="font-display text-lg font-semibold text-cream-50">Admin</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className="rounded-xl border border-white/10 p-2 text-cream-200"
          aria-label="Toggle admin menu"
        >
          {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 bg-charcoal-950 shadow-2xl">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/60" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
