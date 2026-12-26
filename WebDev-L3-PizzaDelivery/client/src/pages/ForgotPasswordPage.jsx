import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, ExternalLink, Loader2, Mail } from 'lucide-react';
import { requestPasswordReset } from '../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email.trim());
      setResult(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to process request right now.');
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
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cream-400 transition hover:text-ember-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>

        <h1 className="mt-4 font-display text-2xl font-semibold text-cream-50">Forgot Password?</h1>
        <p className="mt-2 text-sm text-cream-400">
          Enter your email and we will send a secure, one-time password reset link valid for 15 minutes.
        </p>

        {result ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <p>{result.message}</p>
              </div>
            </div>

            {result.passwordResetPreview?.devActionUrl && (
              <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-200">
                <p className="font-semibold">Development Mode Preview (SMTP not configured)</p>
                <a
                  href={result.passwordResetPreview.devActionUrl}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 font-bold text-charcoal-950 hover:bg-amber-300"
                >
                  Open Reset Password Page
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div className="rounded-2xl border border-tomato-500/35 bg-tomato-600/15 px-4 py-3 text-xs text-tomato-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="fp-email" className="mb-1.5 block text-xs font-semibold text-cream-300">
                Registered Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
                <input
                  id="fp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.05] py-3 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none focus:ring-2 focus:ring-ember-500/20"
                />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-ember w-full py-3.5 disabled:opacity-60">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Link...
                </>
              ) : (
                'Send Reset Link'
              )}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ForgotPasswordPage;
