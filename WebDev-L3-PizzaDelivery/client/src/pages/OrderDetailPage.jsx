import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, MapPin, RefreshCw, RotateCcw } from 'lucide-react';
import OrderTrackingTimeline from '../components/order/OrderTrackingTimeline';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { fetchOrderById, reorderPreviousOrder } from '../services/api';
import { getSocket } from '../services/socket';
import { formatINR } from '../utils/pizzaMedia';

const OrderDetailPage = () => {
  const { orderId } = useParams();
  const { refreshCart, setIsOpen } = useCart();
  const { showToast } = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrder = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetchOrderById(orderId);
      setOrder(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load order.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder(false);
  }, [loadOrder]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const handleUpdate = (payload) => {
      if (String(payload.orderId) === String(orderId)) {
        setOrder((prev) =>
          prev
            ? {
                ...prev,
                orderStatus: payload.orderStatus,
                paymentStatus: payload.paymentStatus,
                statusHistory: payload.statusHistory,
              }
            : prev
        );
        showToast(`Live update: Order is now "${payload.orderStatus}"`, 'success');
      }
    };

    socket.on('order:statusUpdated', handleUpdate);
    return () => socket.off('order:statusUpdated', handleUpdate);
  }, [orderId, showToast]);

  useEffect(() => {
    if (!order || !['Order Received', 'In Kitchen', 'Sent to Delivery'].includes(order.orderStatus)) {
      return undefined;
    }
    const timer = window.setInterval(() => loadOrder(true), 10000);
    return () => window.clearInterval(timer);
  }, [order, loadOrder]);

  const handleReorder = async () => {
    try {
      const res = await reorderPreviousOrder(orderId);
      await refreshCart();
      showToast(res.message || 'Items added back to your box!', 'success');
      setIsOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to reorder.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-3 pt-28">
        <Loader2 className="h-8 w-8 animate-spin text-ember-400" />
        <p className="text-sm text-cream-400">Loading order tracking...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="font-display text-2xl text-cream-50">Order Not Found</h1>
          <p className="mt-2 text-sm text-cream-400">{error}</p>
          <Link to="/dashboard" className="btn-ember mt-6">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cream-400 hover:text-ember-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>

        <div className="flex gap-2">
          <button type="button" onClick={() => loadOrder(true)} className="btn-glass px-4 py-2 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Status
          </button>
          <button type="button" onClick={handleReorder} className="btn-ember px-4 py-2 text-xs">
            <RotateCcw className="h-3.5 w-3.5" />
            Reorder
          </button>
        </div>
      </div>

      <div className="mt-5">
        <h1 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
          Order <span className="text-gradient-ember">{order.orderNumber}</span>
        </h1>
        <p className="mt-1 text-xs text-cream-400">
          Placed {new Date(order.createdAt).toLocaleString('en-IN')} · Payment:{' '}
          <span className="font-semibold capitalize text-cream-200">{order.paymentStatus}</span>
          {order.razorpayPaymentId && ` · Ref: ${order.razorpayPaymentId}`}
        </p>
      </div>

      <div className="glass-panel mt-7 rounded-3xl p-6">
        <h2 className="mb-4 font-display text-xl font-semibold text-cream-50">
          Live Kitchen Timeline
        </h2>
        <OrderTrackingTimeline
          orderStatus={order.orderStatus}
          statusHistory={order.statusHistory}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Items Breakdown */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-semibold text-cream-50">Ordered Items</h2>
          <div className="mt-4 space-y-4">
            {order.items?.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3.5 last:border-0 last:pb-0"
              >
                <div>
                  <p className="font-semibold text-cream-100">
                    {item.quantity}× {item.name}
                  </p>
                  <p className="text-xs text-cream-400">
                    {item.size} · {formatINR(item.unitPrice)} each
                  </p>
                  {item.itemType === 'custom' && item.customization && (
                    <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-cream-300">
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5">
                        {item.customization.base?.name}
                      </span>
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5">
                        {item.customization.sauce?.name}
                      </span>
                      {item.customization.cheeses?.map((c) => (
                        <span key={c.id} className="rounded-full bg-amber-400/10 px-2 py-0.5 text-amber-200">
                          {c.name}
                        </span>
                      ))}
                      {item.customization.veggies?.map((v) => (
                        <span key={v.id} className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
                          {v.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="font-display text-lg font-semibold text-cream-50">
                  {formatINR(item.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-1.5 border-t border-white/[0.08] pt-4 text-sm">
            <div className="flex justify-between text-cream-400">
              <span>Subtotal</span>
              <span>{formatINR(order.pricing?.subtotal)}</span>
            </div>
            <div className="flex justify-between text-cream-400">
              <span>GST (5%)</span>
              <span>{formatINR(order.pricing?.tax)}</span>
            </div>
            <div className="flex justify-between text-cream-400">
              <span>Delivery</span>
              <span>
                {order.pricing?.deliveryFee === 0
                  ? 'FREE'
                  : formatINR(order.pricing?.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between pt-2 font-display text-2xl font-semibold text-cream-50">
              <span>Total</span>
              <span>{formatINR(order.pricing?.total)}</span>
            </div>
          </div>
        </div>

        {/* Right: Address + Status Log */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-3xl p-6 text-sm">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ember-400">
              <MapPin className="h-3.5 w-3.5" />
              Delivery Address
            </p>
            <p className="mt-3 font-semibold text-cream-50">{order.deliveryAddress?.fullName}</p>
            <p className="text-cream-300">{order.deliveryAddress?.street}</p>
            <p className="text-cream-300">
              {order.deliveryAddress?.city}, {order.deliveryAddress?.state} –{' '}
              {order.deliveryAddress?.pincode}
            </p>
            <p className="mt-1 text-xs text-cream-400">{order.deliveryAddress?.phone}</p>
            {order.deliveryAddress?.notes && (
              <p className="mt-2 rounded-xl bg-white/[0.04] px-3 py-2 text-xs italic text-cream-300">
                “{order.deliveryAddress.notes}”
              </p>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-cream-400">
              Activity History
            </h2>
            <ul className="mt-4 space-y-3 text-xs">
              {order.statusHistory?.map((entry, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ember-400" />
                  <div>
                    <p className="font-semibold text-cream-100">
                      {entry.status === 'pending_payment' ? 'Payment Pending' : entry.status}
                    </p>
                    {entry.note && <p className="text-cream-400">{entry.note}</p>}
                    <p className="text-[11px] text-cream-500">
                      {new Date(entry.updatedAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
