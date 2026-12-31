import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { AUTH_TOKEN_KEY, adminLoginApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const { refreshUser, setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both admin email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await adminLoginApi({ email: email.trim(), password });
      window.localStorage.setItem(AUTH_TOKEN_KEY, res.token);
      setUser(res.user);
      await refreshUser();
      showToast('Welcome to the Admin Console.', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Admin login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-charcoal-900 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full max-w-md rounded-[2rem] p-8"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cream-400 hover:text-ember-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Customer Store
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ember-gradient shadow-ember">
            <ShieldCheck className="h-6 w-6 text-cream-50" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-cream-50">Admin Portal</h1>
            <p className="text-xs text-cream-400">Authorized kitchen &amp; operations staff only</p>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-tomato-500/35 bg-tomato-600/15 px-4 py-3 text-xs text-tomato-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cream-300">Admin Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@crustandcraft.dev"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cream-300">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-11 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream-400 hover:text-cream-100"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-ember w-full py-3.5 disabled:opacity-60">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Authenticating...
              </>
            ) : (
              'Sign In to Admin Console'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] leading-relaxed text-cream-500">
          Admin accounts cannot be created through public signup. Initialize your first admin via{' '}
          <code className="rounded bg-white/10 px-1 text-ember-300">npm run init-admin</code> in{' '}
          <code className="rounded bg-white/10 px-1 text-ember-300">server/</code>.
        </p>
      </motion.div>
    </div>
  );
};

export default AdminLoginPage;
