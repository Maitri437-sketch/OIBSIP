import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  IndianRupee,
  Loader2,
  Package,
  RefreshCw,
  Users,
} from 'lucide-react';
import {
  fetchAdminDashboard,
  markAdminNotificationsRead,
  triggerLowStockCheckNow,
} from '../../services/api';
import { getSocket } from '../../services/socket';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/pizzaMedia';

const AdminDashboardPage = () => {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingStock, setCheckingStock] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetchAdminDashboard();
      setData(res.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load dashboard.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Real-time Socket.IO refreshes for new paid orders & low-stock alerts
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleNewOrder = (payload) => {
      showToast(`New paid order ${payload.orderNumber} (${formatINR(payload.total)})!`, 'success', 4500);
      loadDashboard();
    };
    const handleLowStock = (payload) => {
      showToast(`Low-stock alert: ${payload.count} ingredient(s) below threshold!`, 'error', 4500);
      loadDashboard();
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:statusUpdated', loadDashboard);
    socket.on('inventory:lowStock', handleLowStock);

    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:statusUpdated', loadDashboard);
      socket.off('inventory:lowStock', handleLowStock);
    };
  }, [loadDashboard, showToast]);

  const handleCheckLowStock = async () => {
    setCheckingStock(true);
    try {
      const res = await triggerLowStockCheckNow(false);
      showToast(res.message, 'info', 4200);
      loadDashboard();
    } catch (err) {
      showToast(err.response?.data?.message || 'Stock check failed.', 'error');
    } finally {
      setCheckingStock(false);
    }
  };

  const handleMarkRead = async () => {
    try {
      await markAdminNotificationsRead();
      loadDashboard();
    } catch {
      // Ignore
    }
  };

  if (loading || !data) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-ember-400" />
        <p className="text-sm text-cream-400">Loading kitchen analytics...</p>
      </div>
    );
  }

  const { kpis, salesChart, inventoryOverview, lowStockItems, recentOrders, notifications, unreadCount } = data;

  const statCards = [
    { label: 'Paid Revenue', value: formatINR(kpis.totalRevenue), icon: IndianRupee, accent: 'text-emerald-400' },
    { label: 'Total Orders', value: kpis.totalOrders, icon: Package, accent: 'text-ember-400' },
    { label: 'Pending Orders', value: kpis.pendingOrders, icon: Clock, accent: 'text-amber-400' },
    { label: 'Completed', value: kpis.completedOrders, icon: CheckCircle2, accent: 'text-sky-400' },
    { label: 'Customers', value: kpis.totalUsers, icon: Users, accent: 'text-violet-400' },
    { label: 'Low-Stock Items', value: kpis.lowStockCount, icon: AlertTriangle, accent: kpis.lowStockCount > 0 ? 'text-tomato-400' : 'text-emerald-400' },
  ];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
            Kitchen <span className="text-gradient-ember">Analytics</span>
          </h1>
          <p className="mt-1 text-sm text-cream-400">
            Real-time orders, paid revenue, and automated stock monitoring
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={handleCheckLowStock}
            disabled={checkingStock}
            className="btn-glass px-4 py-2 text-xs disabled:opacity-60"
          >
            <Bell className="h-3.5 w-3.5 text-ember-400" />
            {checkingStock ? 'Checking...' : 'Run Stock Check'}
          </button>
          <button type="button" onClick={loadDashboard} className="btn-ember px-4 py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map(({ label, value, icon: Icon, accent }) => (
          <div key={label} className="glass-panel rounded-3xl p-4">
            <Icon className={`h-5 w-5 ${accent}`} />
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-cream-400">
              {label}
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-cream-50">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="glass-panel rounded-3xl p-6 xl:col-span-7">
          <h2 className="font-display text-xl font-semibold text-cream-50">
            7-Day Paid Sales Trend
          </h2>
          <p className="text-xs text-cream-400">Verified Razorpay revenue (INR)</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesChart}>
                <defs>
                  <linearGradient id="emberFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F97316" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="date" stroke="#8F8275" fontSize={11} />
                <YAxis stroke="#8F8275" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161311',
                    border: '1px solid rgba(250,245,238,0.12)',
                    borderRadius: '14px',
                    color: '#FAF5EE',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#F97316"
                  strokeWidth={2.5}
                  fill="url(#emberFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 xl:col-span-5">
          <h2 className="font-display text-xl font-semibold text-cream-50">Inventory Overview</h2>
          <p className="text-xs text-cream-400">Total SKUs vs. low-stock items by category</p>
          <div className="mt-5 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryOverview}>
                <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="#8F8275" fontSize={11} />
                <YAxis stroke="#8F8275" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#161311',
                    border: '1px solid rgba(250,245,238,0.12)',
                    borderRadius: '14px',
                    color: '#FAF5EE',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="total" name="Total SKUs" fill="#F97316" radius={[8, 8, 0, 0]} />
                <Bar dataKey="lowStock" name="Low Stock" fill="#EF4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Split: Low Stock + Recent Orders + Notifications */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <div className="glass-panel rounded-3xl p-6 xl:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-cream-50">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-ember-400 hover:underline">
              Manage All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-cream-400">No orders placed yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] text-cream-500">
                    <th className="pb-2.5 pr-3">Order</th>
                    <th className="pb-2.5 pr-3">Customer</th>
                    <th className="pb-2.5 pr-3">Status</th>
                    <th className="pb-2.5 pr-3">Payment</th>
                    <th className="pb-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {recentOrders.map((order) => (
                    <tr key={order._id}>
                      <td className="py-3 pr-3 font-semibold text-cream-100">{order.orderNumber}</td>
                      <td className="py-3 pr-3 text-cream-300">{order.user?.name || 'Guest'}</td>
                      <td className="py-3 pr-3 text-ember-300">{order.orderStatus}</td>
                      <td className="py-3 pr-3 capitalize text-cream-300">{order.paymentStatus}</td>
                      <td className="py-3 text-right font-semibold text-cream-100">
                        {formatINR(order.pricing?.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts + Notifications */}
        <div className="space-y-6 xl:col-span-5">
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-cream-50">Low-Stock Alerts</h2>
              <Link to="/admin/inventory" className="text-xs font-semibold text-ember-400 hover:underline">
                Restock
              </Link>
            </div>
            {lowStockItems.length === 0 ? (
              <p className="mt-4 text-xs text-emerald-300">All ingredients are well stocked!</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {lowStockItems.map((item) => (
                  <li
                    key={item._id}
                    className="flex items-center justify-between rounded-2xl border border-tomato-500/25 bg-tomato-600/10 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-cream-100">{item.name}</p>
                      <p className="capitalize text-cream-400">{item.category}</p>
                    </div>
                    <span className="font-bold text-tomato-300">
                      {item.stock} / {item.lowStockThreshold} {item.unit}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-cream-50">
                Activity Feed {unreadCount > 0 && <span className="ml-1 text-xs text-ember-400">({unreadCount})</span>}
              </h2>
              {unreadCount > 0 && (
                <button type="button" onClick={handleMarkRead} className="text-[11px] font-semibold text-cream-400 hover:text-cream-100">
                  Mark read
                </button>
              )}
            </div>
            {notifications.length === 0 ? (
              <p className="mt-3 text-xs text-cream-400">No recent notifications.</p>
            ) : (
              <ul className="mt-3 max-h-52 space-y-2.5 overflow-y-auto pr-1 text-xs">
                {notifications.map((n) => (
                  <li key={n._id} className="rounded-xl bg-white/[0.03] p-2.5">
                    <p className="font-semibold text-cream-100">{n.title}</p>
                    <p className="text-cream-400">{n.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
