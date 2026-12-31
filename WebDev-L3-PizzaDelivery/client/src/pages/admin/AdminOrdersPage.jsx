import { useCallback, useEffect, useState } from 'react';
import { Eye, Loader2, RefreshCw, Search, X } from 'lucide-react';
import { fetchAdminOrders, updateAdminOrderStatus } from '../../services/api';
import { getSocket } from '../../services/socket';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../utils/pizzaMedia';

const ORDER_STATUSES = [
  'All',
  'Order Received',
  'In Kitchen',
  'Sent to Delivery',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES = ['All', 'paid', 'pending', 'failed', 'refunded'];

const AdminOrdersPage = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('All');
  const [paymentStatus, setPaymentStatus] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState('');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminOrders({
        orderStatus,
        paymentStatus,
        search: search.trim() || undefined,
      });
      setOrders(res.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  }, [orderStatus, paymentStatus, search, showToast]);

  useEffect(() => {
    const t = window.setTimeout(loadOrders, 200);
    return () => window.clearTimeout(t);
  }, [loadOrders]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;
    socket.on('order:new', loadOrders);
    return () => socket.off('order:new', loadOrders);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, payload) => {
    setUpdatingId(orderId);
    try {
      const res = await updateAdminOrderStatus(orderId, payload);
      showToast(res.message, 'success');
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(res.data);
      }
      loadOrders();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update order.', 'error');
    } finally {
      setUpdatingId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
            Order <span className="text-gradient-ember">Management</span>
          </h1>
          <p className="mt-1 text-sm text-cream-400">
            Status changes push live to the customer&apos;s dashboard in real time via Socket.IO
          </p>
        </div>

        <button type="button" onClick={loadOrders} className="btn-glass px-4 py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="glass-panel grid gap-3 rounded-3xl p-4 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer name, email, phone..."
            className="w-full rounded-full border border-white/10 bg-white/[0.05] py-2 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:outline-none"
          />
        </div>
        <select
          value={orderStatus}
          onChange={(e) => setOrderStatus(e.target.value)}
          className="rounded-full border border-white/10 bg-charcoal-900 px-4 py-2 text-xs font-semibold text-cream-100 md:col-span-3"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              Order: {s}
            </option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          className="rounded-full border border-white/10 bg-charcoal-900 px-4 py-2 text-xs font-semibold text-cream-100 md:col-span-3"
        >
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              Payment: {s}
            </option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="glass-panel overflow-hidden rounded-3xl">
        {loading ? (
          <div className="flex justify-center py-14">
            <Loader2 className="h-7 w-7 animate-spin text-ember-400" />
          </div>
        ) : orders.length === 0 ? (
          <p className="py-14 text-center text-sm text-cream-400">No orders found matching filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] bg-white/[0.02] text-xs uppercase tracking-wider text-cream-500">
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-cream-50">{order.orderNumber}</p>
                      <p className="text-[11px] text-cream-500">
                        {new Date(order.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-cream-100">{order.user?.name || order.deliveryAddress?.fullName}</p>
                      <p className="text-[11px] text-cream-500">{order.user?.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        disabled={updatingId === order._id}
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleStatusChange(order._id, { orderStatus: e.target.value })
                        }
                        className="rounded-xl border border-white/15 bg-charcoal-900 px-2.5 py-1.5 text-xs font-semibold text-ember-300"
                      >
                        <option value="pending_payment">Pending Payment</option>
                        <option value="Order Received">Order Received</option>
                        <option value="In Kitchen">In Kitchen</option>
                        <option value="Sent to Delivery">Sent to Delivery</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        disabled={updatingId === order._id}
                        value={order.paymentStatus}
                        onChange={(e) =>
                          handleStatusChange(order._id, { paymentStatus: e.target.value })
                        }
                        className="rounded-xl border border-white/15 bg-charcoal-900 px-2.5 py-1.5 text-xs font-semibold capitalize text-cream-200"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                        <option value="failed">failed</option>
                        <option value="refunded">refunded</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5 font-display text-lg font-semibold text-cream-50">
                      {formatINR(order.pricing?.total)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="btn-glass px-3.5 py-1.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-panel max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-7"
          >
            <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-cream-50">
                  {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-cream-400">
                  Stock Deducted: {selectedOrder.stockDeducted ? 'Yes (atomic)' : 'No'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-full p-1.5 text-cream-400 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-2xl bg-white/[0.03] p-4">
                <p className="font-bold uppercase tracking-wider text-ember-400">Customer</p>
                <p className="mt-1.5 font-semibold text-cream-100">
                  {selectedOrder.deliveryAddress?.fullName}
                </p>
                <p className="text-cream-300">{selectedOrder.user?.email}</p>
                <p className="text-cream-400">{selectedOrder.deliveryAddress?.phone}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.03] p-4">
                <p className="font-bold uppercase tracking-wider text-ember-400">Address</p>
                <p className="mt-1.5 text-cream-200">{selectedOrder.deliveryAddress?.street}</p>
                <p className="text-cream-300">
                  {selectedOrder.deliveryAddress?.city}, {selectedOrder.deliveryAddress?.state} –{' '}
                  {selectedOrder.deliveryAddress?.pincode}
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-cream-400">
                Items &amp; Custom Ingredients
              </h3>
              {selectedOrder.items?.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3.5 text-xs">
                  <div className="flex justify-between font-semibold text-cream-100">
                    <span>
                      {item.quantity}× {item.name}
                    </span>
                    <span>{formatINR(item.lineTotal)}</span>
                  </div>
                  {item.itemType === 'custom' && item.customization && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-cream-200">
                        Base: {item.customization.base?.name}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-cream-200">
                        Sauce: {item.customization.sauce?.name}
                      </span>
                      {item.customization.cheeses?.map((c) => (
                        <span key={c.id} className="rounded-full bg-amber-400/15 px-2 py-0.5 text-amber-200">
                          {c.name}
                        </span>
                      ))}
                      {item.customization.veggies?.map((v) => (
                        <span key={v.id} className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                          {v.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrdersPage;
