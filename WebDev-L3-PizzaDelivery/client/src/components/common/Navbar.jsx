import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, LogIn, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/craft-studio', label: 'Build Pizza' },
  { to: '/about', label: 'Our Craft' },
];

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { summary, setIsOpen } = useCart();
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-2.5' : 'py-4 sm:py-5'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`flex items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 sm:px-6 ${
            scrolled
              ? 'glass-panel shadow-2xl'
              : 'border border-white/[0.06] bg-charcoal-900/50 backdrop-blur-md'
          }`}
        >
          {/* Brand Logo */}
          <Link to="/" className="group flex items-center gap-2.5">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-ember-gradient shadow-ember transition-transform duration-300 group-hover:rotate-12">
              <Flame className="h-5 w-5 text-cream-50" strokeWidth={2.2} />
            </span>
            <div className="leading-none">
              <span className="block font-display text-lg font-semibold tracking-tight text-cream-50 sm:text-xl">
                Crust <span className="text-ember-400">&amp;</span> Craft
              </span>
              <span className="hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-cream-400 sm:block">
                3D Wood-Fired Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `relative rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'text-cream-50'
                      : 'text-cream-400 hover:bg-white/[0.05] hover:text-cream-100'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-ember-500/35 bg-ember-500/15"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    {link.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="hidden items-center gap-2 rounded-full border border-ember-500/30 bg-ember-500/10 px-3.5 py-2 text-xs font-semibold text-cream-100 transition hover:bg-ember-500/20 sm:inline-flex"
              >
                <User className="h-3.5 w-3.5 text-ember-400" />
                <span className="max-w-[90px] truncate">{user?.name?.split(' ')[0] || 'Dashboard'}</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-cream-100 transition hover:border-ember-500/50 hover:bg-ember-500/15 sm:inline-flex"
              >
                <LogIn className="h-3.5 w-3.5 text-ember-400" />
                Sign In
              </Link>
            )}

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-cream-100 transition hover:border-ember-500/50 hover:bg-ember-500/15"
              aria-label={`Open cart with ${summary.count} items`}
            >
              <ShoppingBag className="h-4 w-4" />
              {summary.count > 0 && (
                <motion.span
                  key={summary.count}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-ember-gradient px-1 text-[10px] font-bold text-cream-50 shadow-ember"
                >
                  {summary.count}
                </motion.span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-cream-100 md:hidden"
              aria-label="Toggle mobile menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="glass-panel mt-2.5 flex flex-col gap-1 rounded-3xl p-3 md:hidden"
              aria-label="Mobile navigation"
            >
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-ember-gradient text-cream-50'
                        : 'text-cream-300 hover:bg-white/[0.06] hover:text-cream-50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <Link
                to="/cart"
                className="rounded-2xl px-4 py-3 text-sm font-semibold text-cream-300 transition hover:bg-white/[0.06]"
              >
                Cart ({summary.count})
              </Link>
              <Link
                to={isAuthenticated ? '/dashboard' : '/login'}
                className="mt-1 rounded-2xl border border-ember-500/35 bg-ember-500/15 px-4 py-3 text-sm font-semibold text-ember-300"
              >
                {isAuthenticated ? `Dashboard (${user?.name?.split(' ')[0]})` : 'Sign In / Register'}
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Navbar;
