import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  MapPin,
  Pizza,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { deleteCustomPizza, fetchMyCustomPizzas } from '../services/api';
import { formatINR } from '../utils/pizzaMedia';

const ProfilePage = () => {
  const { user, logout, updateProfile, resendVerification } = useAuth();
  const { addCustomPizza, setIsOpen } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.defaultAddress?.street || '');
  const [city, setCity] = useState(user?.defaultAddress?.city || '');
  const [stateName, setStateName] = useState(user?.defaultAddress?.state || '');
  const [pincode, setPincode] = useState(user?.defaultAddress?.pincode || '');
  const [saving, setSaving] = useState(false);

  const [resending, setResending] = useState(false);
  const [verifyPreviewUrl, setVerifyPreviewUrl] = useState('');

  const [savedCrafts, setSavedCrafts] = useState([]);
  const [loadingCrafts, setLoadingCrafts] = useState(true);

  useEffect(() => {
    setName(user?.name || '');
    setPhone(user?.phone || '');
    setStreet(user?.defaultAddress?.street || '');
    setCity(user?.defaultAddress?.city || '');
    setStateName(user?.defaultAddress?.state || '');
    setPincode(user?.defaultAddress?.pincode || '');
  }, [user]);

  useEffect(() => {
    let active = true;
    fetchMyCustomPizzas()
      .then((res) => {
        if (active) setSavedCrafts(res.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingCrafts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        defaultAddress: {
          street: street.trim(),
          city: city.trim(),
          state: stateName.trim(),
          pincode: pincode.trim(),
        },
      });
      showToast(res.message || 'Profile saved!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      const res = await resendVerification();
      showToast(res.message || 'Verification email sent!', 'success');
      if (res.emailVerification?.devActionUrl) {
        setVerifyPreviewUrl(res.emailVerification.devActionUrl);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not send verification email.', 'error');
    } finally {
      setResending(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out cleanly.', 'info');
    navigate('/');
  };

  const handleDeleteCraft = async (id) => {
    try {
      await deleteCustomPizza(id);
      setSavedCrafts((prev) => prev.filter((item) => item._id !== id));
      showToast('Saved custom pizza deleted.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to delete.', 'error');
    }
  };

  const handleReorderCraft = async (craft) => {
    try {
      await addCustomPizza({
        label: craft.label,
        base: craft.base,
        sauce: craft.sauce,
        cheeses: craft.cheeses,
        veggies: craft.veggies,
        unitPrice: craft.unitPrice,
        quantity: 1,
      });
      showToast(`Added "${craft.label}" to your box!`, 'success');
      setIsOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not add custom pizza.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ember-gradient font-display text-2xl font-bold text-cream-50 shadow-ember">
            {(user?.name || 'U').charAt(0).toUpperCase()}
          </span>
          <div>
            <h1 className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
              {user?.name}
            </h1>
            <p className="text-sm text-cream-400">{user?.email}</p>
          </div>
        </div>

        <button type="button" onClick={handleLogout} className="btn-glass px-5 py-2.5 text-xs">
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </motion.div>

      {/* Verification Status Banner */}
      <div className="mt-6">
        {user?.isEmailVerified ? (
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Email Verified Account
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
              <span>Your email is not verified yet. Please verify to enable full order features.</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {verifyPreviewUrl && (
                <a
                  href={verifyPreviewUrl}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 font-bold text-charcoal-950"
                >
                  Open Verify Link
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                disabled={resending}
                onClick={handleResendVerification}
                className="rounded-full border border-amber-300/40 bg-amber-400/10 px-3.5 py-1.5 font-semibold text-amber-100 hover:bg-amber-400/20 disabled:opacity-50"
              >
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Profile Edit Form */}
        <form onSubmit={handleSaveProfile} className="glass-panel rounded-3xl p-6 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-white/[0.08] pb-4">
            <User className="h-5 w-5 text-ember-400" />
            <h2 className="font-display text-xl font-semibold text-cream-50">Profile &amp; Delivery Address</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cream-300">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-ember-400">
            <MapPin className="h-3.5 w-3.5" />
            Default Delivery Address (pre-fills Day 3 Checkout)
          </div>

          <div className="mt-3 space-y-3">
            <input
              type="text"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="House / Flat No., Street, Landmark"
              className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="State"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
              <input
                type="text"
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="PIN Code"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-ember mt-6 px-6 py-2.5 text-xs disabled:opacity-60">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </form>

        {/* Saved Custom Pizzas */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-2.5">
              <Pizza className="h-5 w-5 text-ember-400" />
              <h2 className="font-display text-xl font-semibold text-cream-50">Saved Custom Builds</h2>
            </div>
            <Link to="/craft-studio" className="text-xs font-semibold text-ember-400 hover:underline">
              + New
            </Link>
          </div>

          {loadingCrafts ? (
            <div className="mt-4 space-y-3">
              <div className="skeleton-shimmer h-20 rounded-2xl" />
              <div className="skeleton-shimmer h-20 rounded-2xl" />
            </div>
          ) : savedCrafts.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-cream-400">You haven&apos;t saved any custom pizzas yet.</p>
              <Link to="/craft-studio" className="btn-glass mt-4 text-xs">
                Open Custom Builder
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {savedCrafts.map((craft) => (
                <div
                  key={craft._id}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-cream-50">{craft.label}</h3>
                      <p className="mt-1 text-xs text-cream-400">
                        {craft.base?.name} · {craft.sauce?.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-cream-500">
                        {craft.cheeses?.map((c) => c.name).join(', ')}
                        {craft.veggies?.length ? ` · +${craft.veggies.length} veggies` : ''}
                      </p>
                    </div>
                    <span className="font-display text-lg font-semibold text-cream-50">
                      {formatINR(craft.unitPrice)}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReorderCraft(craft)}
                      className="btn-ember px-4 py-1.5 text-[11px]"
                    >
                      Add to Box
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCraft(craft._id)}
                      className="ml-auto rounded-full p-1.5 text-cream-500 hover:bg-tomato-600/20 hover:text-tomato-400"
                      aria-label={`Delete ${craft.label}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Order History Link */}
      <div className="glass-panel mt-6 rounded-3xl p-6 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-cream-50">Order History &amp; Live Tracking</h2>
            <p className="mt-1 text-sm text-cream-400">
              View past orders, Razorpay payment receipts, and follow your 3-stage delivery timeline live.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link to="/dashboard" className="btn-ember px-5 py-2.5 text-xs">
              Open Dashboard
            </Link>
            <Link to="/cart" className="btn-glass px-5 py-2.5 text-xs">
              View Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
