import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, CheckCircle2, Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { confirmPasswordReset } from '../services/api';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const rules = useMemo(
    () => [
      { label: '8+ characters', ok: password.length >= 8 },
      { label: 'Uppercase letter', ok: /[A-Z]/.test(password) },
      { label: 'Lowercase letter', ok: /[a-z]/.test(password) },
      { label: 'Number (0–9)', ok: /[0-9]/.test(password) },
    ],
    [password]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!token) {
      setError('Reset token is missing from this URL.');
      return;
    }
    if (rules.some((r) => !r.ok)) {
      setError('Please meet all password strength requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await confirmPasswordReset({ token, password });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Reset link is invalid or expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-md items-center px-4 pt-28 pb-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel w-full rounded-[2rem] p-7 sm:p-9"
      >
        {done ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-cream-50">
              Password Updated!
            </h1>
            <p className="mt-2 text-sm text-cream-300">
              Your new password is active. Sign in with your updated credentials.
            </p>
            <Link to="/login" className="btn-ember mt-6 w-full">
              Go to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-semibold text-cream-50">Set New Password</h1>
            <p className="mt-2 text-sm text-cream-400">
              Choose a strong password for your Crust &amp; Craft account.
            </p>

            {error && (
              <div className="mt-5 rounded-2xl border border-tomato-500/35 bg-tomato-600/15 px-4 py-3 text-xs text-tomato-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label htmlFor="rp-pass" className="mb-1.5 block text-xs font-semibold text-cream-300">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
                  <input
                    id="rp-pass"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-11 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none focus:ring-2 focus:ring-ember-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream-400 hover:text-cream-100"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                  {rules.map((r) => (
                    <span
                      key={r.label}
                      className={`inline-flex items-center gap-1.5 text-[11px] ${
                        r.ok ? 'text-emerald-400' : 'text-cream-500'
                      }`}
                    >
                      <Check className={`h-3 w-3 ${r.ok ? 'opacity-100' : 'opacity-30'}`} />
                      {r.label}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="rp-confirm" className="mb-1.5 block text-xs font-semibold text-cream-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
                  <input
                    id="rp-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none focus:ring-2 focus:ring-ember-500/20"
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="btn-ember w-full py-3.5 disabled:opacity-60">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating Password...
                  </>
                ) : (
                  'Update Password'
                )}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPasswordPage;
