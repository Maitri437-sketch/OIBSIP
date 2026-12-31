import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  CreditCard,
  LogOut,
  Package,
  RefreshCw,
  RotateCcw,
  Sparkles,
  User,
} from 'lucide-react';
import OrderTrackingTimeline from '../components/order/OrderTrackingTimeline';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { fetchMyOrders, reorderPreviousOrder } from '../services/api';
import { getSocket } from '../services/socket';
import { formatINR } from '../utils/pizzaMedia';

const STATUS_BADGE = {
  pending_payment: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
  'Order Received': 'border-sky-400/35 bg-sky-500/15 text-sky-200',
  'In Kitchen': 'border-ember-400/35 bg-ember-500/15 text-ember-200',
  'Sent to Delivery': 'border-violet-400/35 bg-violet-500/15 text-violet-200',
  Delivered: 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200',
  Cancelled: 'border-tomato-400/35 bg-tomato-600/15 text-tomato-200',
};

const PAYMENT_BADGE = {
  paid: 'text-emerald-300',
  pending: 'text-amber-300',
  failed: 'text-tomato-300',
  refunded: 'text-sky-300',
};

const UserDashboardPage = () => {
  const { user, logout } = useAuth();
  const { refreshCart, setIsOpen } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetchMyOrders();
      setOrders(res.data || []);
    } catch {
      // Keep existing state on transient polling failure
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(false);
  }, [loadOrders]);

  // Real-time Socket.IO listener for instant kitchen status updates
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleStatusUpdate = (payload) => {
      setOrders((prev) =>
        prev.map((order) =>
          String(order._id) === String(payload.orderId)
            ? {
                ...order,
                orderStatus: payload.orderStatus,
                paymentStatus: payload.paymentStatus,
                statusHistory: payload.statusHistory,
              }
            : order
        )
      );
      showToast(`Order ${payload.orderNumber} updated to "${payload.orderStatus}"!`, 'info', 4000);
    };

    socket.on('order:statusUpdated', handleStatusUpdate);
    return () => socket.off('order:statusUpdated', handleStatusUpdate);
  }, [showToast]);

  // Live polling every 12 seconds for active orders (real-time Socket.IO layer added Day 4)
  useEffect(() => {
    const hasActiveOrder = orders.some((o) =>
      ['Order Received', 'In Kitchen', 'Sent to Delivery'].includes(o.orderStatus)
    );
    if (!hasActiveOrder) return undefined;

    const timer = window.setInterval(() => loadOrders(true), 12000);
    return () => window.clearInterval(timer);
  }, [orders, loadOrders]);

  const metrics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const activeOrders = orders.filter((o) =>
      ['Order Received', 'In Kitchen', 'Sent to Delivery'].includes(o.orderStatus)
    );
    const totalSpent = paidOrders.reduce((sum, o) => sum + (o.pricing?.total || 0), 0);
    return {
      total: orders.length,
      paid: paidOrders.length,
      active: activeOrders.length,
      totalSpent,
      latestActive: activeOrders[0] || null,
    };
  }, [orders]);

  const handleReorder = async (orderId) => {
    try {
      const res = await reorderPreviousOrder(orderId);
      await refreshCart();
      showToast(res.message || 'Items added to your box!', 'success');
      setIsOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to reorder.', 'error');
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out successfully.', 'info');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
            Customer Dashboard
          </span>
          <h1 className="mt-1 font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
            Hello, <span className="text-gradient-ember">{user?.name?.split(' ')[0]}</span>
          </h1>
          <p className="mt-1 text-sm text-cream-400">{user?.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/profile" className="btn-glass px-4 py-2 text-xs">
            <User className="h-3.5 w-3.5" />
            Profile
          </Link>
          <button
            type="button"
            onClick={() => loadOrders(true)}
            disabled={refreshing}
            className="btn-glass px-4 py-2 text-xs disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button type="button" onClick={handleLogout} className="btn-glass px-4 py-2 text-xs">
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-panel rounded-3xl p-5">
          <Package className="h-5 w-5 text-ember-400" />
          <p className="mt-3 text-xs text-cream-400">Total Orders</p>
          <p className="mt-1 font-display text-3xl font-semibold text-cream-50">{metrics.total}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5">
          <Clock className="h-5 w-5 text-amber-400" />
          <p className="mt-3 text-xs text-cream-400">Active Orders</p>
          <p className="mt-1 font-display text-3xl font-semibold text-cream-50">{metrics.active}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5">
          <CreditCard className="h-5 w-5 text-emerald-400" />
          <p className="mt-3 text-xs text-cream-400">Paid Orders</p>
          <p className="mt-1 font-display text-3xl font-semibold text-cream-50">{metrics.paid}</p>
        </div>
        <div className="glass-panel rounded-3xl p-5">
          <Sparkles className="h-5 w-5 text-ember-400" />
          <p className="mt-3 text-xs text-cream-400">Total Spent</p>
          <p className="mt-1 font-display text-3xl font-semibold text-cream-50">
            {formatINR(metrics.totalSpent)}
          </p>
        </div>
      </div>

      {/* Active Order Live Tracker Spotlight */}
      {metrics.latestActive && (
        <div className="glass-panel mt-8 rounded-[2rem] border-ember-500/35 p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-ember-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-ember-400" />
                Live Order Tracking
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-cream-50">
                Order {metrics.latestActive.orderNumber}
              </h2>
            </div>
            <Link to={`/orders/${metrics.latestActive._id}`} className="btn-glass px-4 py-2 text-xs">
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <OrderTrackingTimeline
            orderStatus={metrics.latestActive.orderStatus}
            statusHistory={metrics.latestActive.statusHistory}
          />
          <p className="mt-4 text-[11px] text-cream-500">
            Auto-refreshing every 12 seconds for live kitchen status updates.
          </p>
        </div>
      )}

      {/* Order History */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-cream-50">Order History</h2>
          <Link to="/craft-studio" className="text-xs font-semibold text-ember-400 hover:underline">
            + Build Custom Pizza
          </Link>
        </div>

        {loading ? (
          <div className="mt-5 space-y-4">
            <div className="skeleton-shimmer h-28 rounded-3xl" />
            <div className="skeleton-shimmer h-28 rounded-3xl" />
          </div>
        ) : orders.length === 0 ? (
          <div className="glass-panel mt-5 rounded-3xl px-6 py-16 text-center">
            <Package className="mx-auto h-11 w-11 text-ember-400/70" />
            <h3 className="mt-4 font-display text-2xl text-cream-50">No orders placed yet</h3>
            <p className="mt-2 text-sm text-cream-400">
              Your confirmed wood-fired orders and live tracking timeline will appear right here.
            </p>
            <Link to="/menu" className="btn-ember mt-6">
              Order Your First Pizza
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="glass-panel flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-display text-lg font-semibold text-cream-50">
                      {order.orderNumber}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[order.orderStatus] || 'border-white/15 text-cream-300'
                      }`}
                    >
                      {order.orderStatus === 'pending_payment'
                        ? 'Pending Payment'
                        : order.orderStatus}
                    </span>
                  </div>

                  <p className="text-xs text-cream-400">
                    {new Date(order.createdAt).toLocaleString('en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    · {order.items?.length || 0} item(s) · Payment:{' '}
                    <span className={`font-semibold capitalize ${PAYMENT_BADGE[order.paymentStatus]}`}>
                      {order.paymentStatus}
                    </span>
                  </p>

                  <p className="text-xs text-cream-500">
                    {order.items?.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-display text-2xl font-semibold text-cream-50">
                    {formatINR(order.pricing?.total)}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleReorder(order._id)}
                    className="btn-glass px-4 py-2 text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reorder
                  </button>

                  <Link to={`/orders/${order._id}`} className="btn-ember px-4 py-2 text-xs">
                    Track
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboardPage;
