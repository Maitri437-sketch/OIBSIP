import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Database, RefreshCw, Server, ShieldCheck, XCircle } from 'lucide-react';
import { fetchHealth } from '../services/api';

const roadmap = [
  {
    day: 'Day 1',
    title: 'Foundation, 3D Hero & Premium Design System',
    status: 'Completed',
    active: true,
    items: [
      'React + Vite + Tailwind + Framer Motion + Three.js / R3F setup',
      'Node.js + Express + Mongoose backend with Helmet, CORS & rate limiting',
      'Responsive landing page, Menu search/filter, Quick-View modal & Cart preview',
      'Live /api/health & /api/pizzas endpoints + idempotent MongoDB seed script',
    ],
  },
  {
    day: 'Day 2',
    title: 'Authentication & Interactive Custom Pizza Builder',
    status: 'Completed',
    active: true,
    items: [
      'JWT login/register, bcrypt hashing & Nodemailer email verification',
      'Forgot password / expiring token reset flow & protected routes',
      '4-step Custom Pizza Builder (6 bases, 6 sauces, 5 cheeses, 10 veggies) + DB cart',
    ],
  },
  {
    day: 'Day 3',
    title: 'Razorpay Test Payments & Order Tracking',
    status: 'Completed',
    active: true,
    items: [
      'Backend Order & Payment models with checkout address flow',
      'Razorpay Test Mode order creation & HMAC signature verification',
      'User dashboard, order history & 3-stage tracking timeline',
    ],
  },
  {
    day: 'Day 4',
    title: 'Admin Console, Inventory & Automated Alerts',
    status: 'Completed',
    active: true,
    items: [
      'Separate admin login, RBAC & analytics dashboard',
      'Atomic stock deduction & manual inventory CRUD with thresholds',
      'node-cron + Nodemailer low-stock alerts & real-time order updates',
    ],
  },
  {
    day: 'Day 5',
    title: 'QA Testing, Polish & Final Documentation',
    status: 'Upcoming',
    items: [
      'End-to-end verification of auth, payments, stock & alerts',
      'Responsive audit, loading/error polish & performance tuning',
      'Final README, screenshots & clean-install verification',
    ],
  },
];

const AboutPage = () => {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const checkHealth = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setError(err.message || 'Unable to reach backend API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
          Architecture &amp; Status
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
          Live System <span className="text-gradient-ember">Diagnostics</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-cream-400 sm:text-base">
          Real-time health metrics directly from <code className="rounded bg-white/10 px-1.5 py-0.5 text-ember-300">GET /api/health</code>,
          plus the genuine 5-day build roadmap for Oasis Infobyte Level 3.
        </p>
      </motion.div>

      {/* Live Health Panel */}
      <div className="glass-panel mt-8 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ember-500/15 text-ember-400">
              <Server className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-semibold text-cream-50">Backend API Health</h2>
              <p className="text-xs text-cream-400">Zero mocks — live response from Express server</p>
            </div>
          </div>
          <button
            type="button"
            onClick={checkHealth}
            disabled={loading}
            className="btn-glass px-4 py-2 text-xs disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-20 rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-tomato-500/30 bg-tomato-600/10 p-4 text-sm text-tomato-300">
            <XCircle className="h-5 w-5 shrink-0" />
            <span>API Offline: {error}. Start the backend server on port 5000.</span>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-xs text-cream-400">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                API Status
              </div>
              <p className="mt-2 font-display text-xl font-semibold text-emerald-300">
                Online · {health.environment}
              </p>
              <p className="mt-1 text-xs text-cream-500">Uptime: {health.uptimeSeconds}s</p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-xs text-cream-400">
                <Database className="h-4 w-4 text-ember-400" />
                MongoDB State
              </div>
              <p
                className={`mt-2 font-display text-xl font-semibold capitalize ${
                  health.database?.state === 'connected' ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {health.database?.state?.replace('_', ' ') || 'Unknown'}
              </p>
              <p className="mt-1 text-xs text-cream-500">
                {health.database?.configured
                  ? health.database.database || 'Connecting...'
                  : 'Set MONGODB_URI in server/.env'}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
              <div className="flex items-center gap-2 text-xs text-cream-400">
                <Clock className="h-4 w-4 text-ember-400" />
                Active Phase
              </div>
              <p className="mt-2 font-display text-xl font-semibold text-cream-50">Day 4</p>
              <p className="mt-1 text-xs text-cream-500">{health.phase}</p>
            </div>
          </div>
        )}
      </div>

      {/* 5-Day Roadmap */}
      <h2 className="mt-14 font-display text-3xl font-semibold text-cream-50">
        Five-Day Build <span className="text-gradient-ember">Roadmap</span>
      </h2>
      <div className="mt-6 space-y-4">
        {roadmap.map((stage) => (
          <div
            key={stage.day}
            className={`glass-panel rounded-3xl p-6 ${
              stage.active ? 'border-ember-500/40 ring-1 ring-ember-500/20' : ''
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                    stage.active
                      ? 'bg-ember-gradient text-cream-50'
                      : 'bg-white/[0.07] text-cream-400'
                  }`}
                >
                  {stage.day}
                </span>
                <h3 className="font-display text-xl font-semibold text-cream-50">{stage.title}</h3>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  stage.active ? 'text-emerald-400' : 'text-cream-500'
                }`}
              >
                {stage.active ? <CheckCircle2 className="h-4 w-4" /> : <Clock className="h-4 w-4" />}
                {stage.status}
              </span>
            </div>
            <ul className="mt-4 grid gap-2 text-sm text-cream-300 sm:grid-cols-2">
              {stage.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ember-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AboutPage;
