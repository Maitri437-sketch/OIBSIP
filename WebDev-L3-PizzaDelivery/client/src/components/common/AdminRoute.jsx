import { Navigate } from 'react-router-dom';
import { Loader2, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

/**
 * Strictly guards Admin Console pages. Normal customers are blocked cleanly.
 */
const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-charcoal-900">
        <Loader2 className="h-8 w-8 animate-spin text-ember-400" />
        <p className="text-sm text-cream-400">Verifying admin privileges...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  if (user?.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal-900 px-4">
        <div className="glass-panel max-w-md rounded-3xl p-8 text-center">
          <ShieldAlert className="mx-auto h-12 w-12 text-tomato-400" />
          <h1 className="mt-4 font-display text-2xl font-semibold text-cream-50">
            Admin Access Required
          </h1>
          <p className="mt-2 text-sm text-cream-400">
            Your account does not have administrator permissions. Sign in via the Admin Portal with an admin account.
          </p>
          <a href="/admin/login" className="btn-ember mt-6 inline-flex">
            Go to Admin Login
          </a>
        </div>
      </div>
    );
  }

  return children;
};

export default AdminRoute;
