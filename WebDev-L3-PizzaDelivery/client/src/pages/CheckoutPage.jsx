import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import {
  createPaymentOrder,
  fetchPaymentConfig,
  markRazorpayPaymentFailed,
  verifyRazorpayPayment,
} from '../services/api';
import { loadRazorpayScript } from '../utils/loadRazorpay';
import { formatINR, getPizzaImage } from '../utils/pizzaMedia';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, summary, refreshCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [paymentConfig, setPaymentConfig] = useState({ loading: true, configured: false });
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.defaultAddress?.street || '');
  const [city, setCity] = useState(user?.defaultAddress?.city || '');
  const [stateName, setStateName] = useState(user?.defaultAddress?.state || '');
  const [pincode, setPincode] = useState(user?.defaultAddress?.pincode || '');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    setFullName((v) => v || user?.name || '');
    setPhone((v) => v || user?.phone || '');
    setStreet((v) => v || user?.defaultAddress?.street || '');
    setCity((v) => v || user?.defaultAddress?.city || '');
    setStateName((v) => v || user?.defaultAddress?.state || '');
    setPincode((v) => v || user?.defaultAddress?.pincode || '');
  }, [user]);

  useEffect(() => {
    fetchPaymentConfig()
      .then((res) => setPaymentConfig({ loading: false, ...res }))
      .catch(() => setPaymentConfig({ loading: false, configured: false }));
  }, []);

  const validateForm = () => {
    if (fullName.trim().length < 2) return 'Please enter the recipient full name.';
    if (!/^[+]?[\d\s-]{8,15}$/.test(phone.trim())) return 'Please enter a valid phone number.';
    if (street.trim().length < 5) return 'Please enter a complete street address.';
    if (city.trim().length < 2) return 'Please enter your city.';
    if (stateName.trim().length < 2) return 'Please enter your state.';
    if (!/^\d{6}$/.test(pincode.trim())) return 'Please enter a valid 6-digit PIN code.';
    return '';
  };

  const handlePayWithRazorpay = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty. Add pizzas before checking out.');
      return;
    }

    if (!paymentConfig.configured) {
      setError(
        'Razorpay Test Mode keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.'
      );
      return;
    }

    setProcessing(true);
    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        setError('Unable to load Razorpay Checkout SDK. Please check your internet connection.');
        setProcessing(false);
        return;
      }

      // 1. Create pending order + Razorpay order securely on the backend
      const orderRes = await createPaymentOrder({
        fullName: fullName.trim(),
        phone: phone.trim(),
        street: street.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        notes: notes.trim(),
      });

      const { orderId, orderNumber, razorpayOrderId, amountPaise, currency, keyId } =
        orderRes.data;

      // 2. Open Razorpay Test Mode Checkout Modal
      const razorpay = new window.Razorpay({
        key: keyId,
        amount: amountPaise,
        currency,
        name: 'Crust & Craft',
        description: `Artisan Pizza Order ${orderNumber}`,
        order_id: razorpayOrderId,
        prefill: {
          name: fullName.trim(),
          email: user?.email || '',
          contact: phone.trim(),
        },
        theme: {
          color: '#F97316',
        },
        modal: {
          ondismiss: async () => {
            try {
              await markRazorpayPaymentFailed({
                razorpayOrderId,
                reason: 'Customer closed Razorpay checkout window.',
              });
            } catch {
              // Ignore non-critical log failure
            }
            setError('Payment was cancelled before completion. Your cart is still saved.');
            setProcessing(false);
          },
        },
        handler: async (response) => {
          // 3. NEVER trust frontend success — verify HMAC signature on the backend!
          try {
            const verifyRes = await verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshCart();
            showToast(verifyRes.message || 'Payment verified & order confirmed!', 'success', 4000);
            navigate(`/orders/${orderId}/confirmation`, { replace: true });
          } catch (verifyErr) {
            setError(
              verifyErr.response?.data?.message ||
                'Payment verification failed on server. Order was NOT confirmed.'
            );
            setProcessing(false);
          }
        },
      });

      razorpay.on('payment.failed', async (failureResp) => {
        const reason = failureResp?.error?.description || 'Payment failed in gateway.';
        try {
          await markRazorpayPaymentFailed({ razorpayOrderId, reason });
        } catch {
          // Ignore
        }
        setError(`Payment failed: ${reason}`);
        setProcessing(false);
      });

      razorpay.open();
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || 'Unable to start payment checkout.'
      );
      setProcessing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-32 pb-16 text-center">
        <div className="glass-panel rounded-[2rem] p-12">
          <ShoppingBag className="mx-auto h-12 w-12 text-ember-400" />
          <h1 className="mt-4 font-display text-3xl font-semibold text-cream-50">
            Your Cart is Empty
          </h1>
          <p className="mt-2 text-sm text-cream-400">
            Add wood-fired pizzas or a custom creation before proceeding to checkout.
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Link to="/menu" className="btn-ember">
              Browse Menu
            </Link>
            <Link to="/dashboard" className="btn-glass">
              View My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cream-400 transition hover:text-ember-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Cart
      </Link>

      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
        <h1 className="font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
          Secure <span className="text-gradient-ember">Checkout</span>
        </h1>
        <p className="mt-2 text-sm text-cream-400">
          Totals are recalculated on the server and confirmed only after Razorpay HMAC-SHA256 verification.
        </p>
      </motion.div>

      {/* Honest Razorpay Configuration Notice */}
      {!paymentConfig.loading && !paymentConfig.configured && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3.5 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold text-amber-100">Razorpay Test Keys Not Configured</p>
            <p className="mt-1 leading-relaxed">
              Add <code className="rounded bg-black/30 px-1">RAZORPAY_KEY_ID</code> and{' '}
              <code className="rounded bg-black/30 px-1">RAZORPAY_KEY_SECRET</code> to{' '}
              <code className="rounded bg-black/30 px-1">server/.env</code> and restart the backend to enable live
              Test Mode payments. No fake payment verification is used.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handlePayWithRazorpay} className="mt-8 grid gap-8 lg:grid-cols-12" noValidate>
        {/* Left: Delivery Details */}
        <div className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
            <MapPin className="h-5 w-5 text-ember-400" />
            <h2 className="font-display text-xl font-semibold text-cream-50">
              Delivery Address
            </h2>
          </div>

          {error && (
            <div className="mt-5 rounded-2xl border border-tomato-500/35 bg-tomato-600/15 px-4 py-3 text-xs text-tomato-200">
              {error}
            </div>
          )}

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">
                Recipient Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">
                Phone Number *
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-cream-300">
              Street Address / Landmark *
            </label>
            <input
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="Flat / House No., Street, Area, Landmark"
              className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
            />
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">City *</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">State *</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">PIN Code *</label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="560038"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-cream-300">
              Delivery Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={250}
              placeholder="Ring doorbell twice, extra chili flakes..."
              className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
            />
          </div>

          <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3 text-xs text-emerald-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>
              Protected by Razorpay Test Mode &amp; server-side HMAC-SHA256 signature verification.
            </span>
          </div>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="glass-panel sticky top-24 rounded-3xl p-6">
            <h2 className="font-display text-xl font-semibold text-cream-50">Order Summary</h2>

            <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-3 text-sm">
                  <img
                    src={getPizzaImage(item)}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-cream-100">{item.name}</p>
                    <p className="text-xs text-cream-400">
                      {item.quantity} × {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="font-semibold text-cream-100">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-sm">
              <div className="flex justify-between text-cream-400">
                <span>Subtotal</span>
                <span>{formatINR(summary.subtotal)}</span>
              </div>
              <div className="flex justify-between text-cream-400">
                <span>GST (5%)</span>
                <span>{formatINR(summary.tax)}</span>
              </div>
              <div className="flex justify-between text-cream-400">
                <span>Delivery</span>
                <span className={summary.deliveryFee === 0 ? 'font-semibold text-emerald-400' : ''}>
                  {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/[0.08] pt-3 font-display text-2xl font-semibold text-cream-50">
                <span>Payable</span>
                <span>{formatINR(summary.total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={processing || paymentConfig.loading}
              className="btn-ember mt-6 w-full py-3.5 disabled:opacity-60"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Secure Payment...
                </>
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  Pay {formatINR(summary.total)} with Razorpay
                </>
              )}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-cream-500">
              <Lock className="h-3 w-3" />
              Test Mode · No real money is charged
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default CheckoutPage;
