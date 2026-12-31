import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Loader2, MapPin, ShieldCheck } from 'lucide-react';
import OrderTrackingTimeline from '../components/order/OrderTrackingTimeline';
import { fetchOrderById } from '../services/api';
import { formatINR } from '../utils/pizzaMedia';

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrderById(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load order details.'))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-3 pt-28">
        <Loader2 className="h-8 w-8 animate-spin text-ember-400" />
        <p className="text-sm text-cream-400">Loading your confirmed order...</p>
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
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-panel rounded-[2.25rem] p-7 sm:p-10"
      >
        <div className="text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/35">
            <CheckCircle2 className="h-9 w-9" />
          </span>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Payment Verified on Server
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
            Order Confirmed!
          </h1>
          <p className="mt-2 text-sm text-cream-300">
            Order <strong className="text-ember-300">{order.orderNumber}</strong> is now in our queue.
          </p>
        </div>

        {/* Tracking Timeline */}
        <div className="mt-8">
          <OrderTrackingTimeline
            orderStatus={order.orderStatus}
            statusHistory={order.statusHistory}
          />
        </div>

        {/* Details Grid */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 text-sm">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ember-400">
              <MapPin className="h-3.5 w-3.5" />
              Delivery Address
            </p>
            <p className="mt-2 font-semibold text-cream-50">{order.deliveryAddress?.fullName}</p>
            <p className="text-cream-300">{order.deliveryAddress?.street}</p>
            <p className="text-cream-300">
              {order.deliveryAddress?.city}, {order.deliveryAddress?.state} –{' '}
              {order.deliveryAddress?.pincode}
            </p>
            <p className="mt-1 text-xs text-cream-400">{order.deliveryAddress?.phone}</p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-5 text-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-ember-400">
              Payment Summary
            </p>
            <div className="mt-2 space-y-1.5 text-cream-300">
              <div className="flex justify-between">
                <span>Status</span>
                <span className="font-semibold capitalize text-emerald-300">
                  {order.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment ID</span>
                <span className="font-mono text-xs text-cream-200">
                  {order.razorpayPaymentId || '—'}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/[0.08] pt-2 font-display text-xl font-semibold text-cream-50">
                <span>Total Paid</span>
                <span>{formatINR(order.pricing?.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cream-400">
            Items Ordered ({order.items?.length || 0})
          </h2>
          <div className="mt-3 space-y-2.5">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-semibold text-cream-100">
                    {item.quantity}× {item.name}
                  </p>
                  {item.itemType === 'custom' && item.customization && (
                    <p className="text-xs text-cream-500">
                      {item.customization.base?.name} · {item.customization.sauce?.name}
                    </p>
                  )}
                </div>
                <span className="font-semibold text-cream-200">{formatINR(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={`/orders/${order._id}`} className="btn-ember">
            Track Order Live
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/dashboard" className="btn-glass">
            Go to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderConfirmationPage;
