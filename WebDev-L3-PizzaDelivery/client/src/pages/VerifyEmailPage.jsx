import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { verifyEmailToken } from '../services/api';
import { useAuth } from '../context/AuthContext';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { isAuthenticated, refreshUser } = useAuth();

  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Verification token is missing from this link.'
  );

  useEffect(() => {
    if (!token) return;
    let active = true;

    const runVerification = async () => {
      try {
        const res = await verifyEmailToken(token);
        if (!active) return;
        setStatus('success');
        setMessage(res.message || 'Your email has been verified!');
        if (isAuthenticated) {
          refreshUser();
        }
      } catch (err) {
        if (!active) return;
        setStatus('error');
        setMessage(
          err.response?.data?.message || 'Verification link is invalid or expired.'
        );
      }
    };

    runVerification();
    return () => {
      active = false;
    };
  }, [token, isAuthenticated, refreshUser]);

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 pt-28 pb-16">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel w-full rounded-[2rem] p-8 text-center"
      >
        {status === 'verifying' && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-ember-400" />
            <h1 className="mt-5 font-display text-2xl font-semibold text-cream-50">
              Verifying Email
            </h1>
            <p className="mt-2 text-sm text-cream-400">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
            <h1 className="mt-5 font-display text-2xl font-semibold text-cream-50">
              Email Verified!
            </h1>
            <p className="mt-2 text-sm text-cream-300">{message}</p>
            <div className="mt-7 flex flex-col gap-2.5">
              <Link to={isAuthenticated ? '/profile' : '/login'} className="btn-ember w-full">
                {isAuthenticated ? 'Go to My Profile' : 'Sign In Now'}
              </Link>
              <Link to="/craft-studio" className="btn-glass w-full text-xs">
                Build a Custom Pizza
              </Link>
            </div>
          </>
        )}

        {status === 'error' && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-tomato-400" />
            <h1 className="mt-5 font-display text-2xl font-semibold text-cream-50">
              Verification Failed
            </h1>
            <p className="mt-2 text-sm text-cream-400">{message}</p>
            <div className="mt-7 flex flex-col gap-2.5">
              <Link to={isAuthenticated ? '/profile' : '/login'} className="btn-ember w-full">
                {isAuthenticated ? 'Resend From Profile' : 'Back to Sign In'}
              </Link>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default VerifyEmailPage;
