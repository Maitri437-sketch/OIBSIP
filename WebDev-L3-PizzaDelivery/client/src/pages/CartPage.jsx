import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Minus, Pencil, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatINR, getPizzaImage } from '../utils/pizzaMedia';

const CartPage = () => {
  const { items, summary, updateQuantity, removeItem, clearCart, syncedToServer } = useCart();
  const { showToast } = useToast();

  const freeDeliveryRemaining = Math.max(0, 699 - summary.subtotal);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
            {syncedToServer ? 'Synced with MongoDB' : 'Guest Cart Preview'}
          </span>
          <h1 className="mt-2 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
            Your Pizza <span className="text-gradient-ember">Box</span>
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart();
              showToast('Cart cleared.', 'info');
            }}
            className="text-xs font-semibold text-cream-400 transition hover:text-tomato-400"
          >
            Clear All Items
          </button>
        )}
      </motion.div>

      {items.length === 0 ? (
        <div className="glass-panel mt-10 flex flex-col items-center rounded-[2rem] px-6 py-20 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ember-400">
            <ShoppingBag className="h-8 w-8" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-semibold text-cream-50">
            Your box is currently empty
          </h2>
          <p className="mt-2 max-w-md text-sm text-cream-400">
            Add one of our wood-fired signatures or craft your own custom masterpiece in the 4-step studio.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/menu" className="btn-ember">
              Browse Menu
            </Link>
            <Link to="/craft-studio" className="btn-glass">
              <Sparkles className="h-4 w-4 text-ember-400" />
              Build Custom Pizza
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Items Column */}
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.key}
                className="glass-panel flex flex-col gap-4 rounded-3xl p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <img
                  src={getPizzaImage(item)}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded-2xl object-cover"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-xl font-semibold text-cream-50">{item.name}</h2>
                    {item.itemType === 'custom' && (
                      <span className="rounded-full border border-ember-500/35 bg-ember-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ember-300">
                        Custom
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cream-400">
                    {item.size} · {formatINR(item.price)} each
                  </p>

                  {item.itemType === 'custom' && item.customization && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] text-cream-300">
                      <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5">
                        {item.customization.base?.name}
                      </span>
                      <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5">
                        {item.customization.sauce?.name}
                      </span>
                      {item.customization.cheeses?.map((c) => (
                        <span key={c.id} className="rounded-full bg-amber-400/10 px-2.5 py-0.5 text-amber-200">
                          {c.name}
                        </span>
                      ))}
                      {item.customization.veggies?.map((v) => (
                        <span key={v.id} className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-emerald-300">
                          {v.name}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-3.5 flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-charcoal-950/70 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-cream-300 hover:bg-white/10"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-5 text-center text-xs font-bold text-cream-100">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-cream-300 hover:bg-white/10"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    {item.itemType === 'custom' && (
                      <Link
                        to={`/craft-studio?edit=${encodeURIComponent(item.key)}`}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-ember-400 transition hover:bg-ember-500/15"
                      >
                        <Pencil className="h-3 w-3" />
                        Edit
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.key);
                        showToast(`Removed ${item.name}`, 'info');
                      }}
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-cream-400 transition hover:bg-tomato-600/20 hover:text-tomato-400"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>

                <span className="shrink-0 font-display text-2xl font-semibold text-cream-50">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Summary Column */}
          <aside className="lg:col-span-4">
            <div className="glass-panel sticky top-24 rounded-3xl p-6">
              <h2 className="font-display text-xl font-semibold text-cream-50">Order Summary</h2>

              <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
                <p className="text-xs text-cream-300">
                  {freeDeliveryRemaining === 0
                    ? 'Complimentary hot delivery unlocked!'
                    : `Add ${formatINR(freeDeliveryRemaining)} more for free delivery`}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-ember-gradient transition-all duration-500"
                    style={{ width: `${Math.min(100, (summary.subtotal / 699) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                <div className="flex justify-between text-cream-400">
                  <span>Subtotal ({summary.count} items)</span>
                  <span>{formatINR(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-cream-400">
                  <span>GST (5%)</span>
                  <span>{formatINR(summary.tax)}</span>
                </div>
                <div className="flex justify-between text-cream-400">
                  <span>Delivery Charge</span>
                  <span className={summary.deliveryFee === 0 ? 'font-semibold text-emerald-400' : ''}>
                    {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/[0.08] pt-3 font-display text-2xl font-semibold text-cream-50">
                  <span>Total</span>
                  <span>{formatINR(summary.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  showToast(
                    'Checkout & Razorpay Test Mode go live in Day 3! Everything in your cart is ready.',
                    'info',
                    4200
                  )
                }
                className="btn-ember mt-6 w-full py-3.5"
              >
                Checkout (Day 3: Razorpay)
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link to="/craft-studio" className="btn-glass mt-3 w-full py-2.5 text-xs">
                <Sparkles className="h-3.5 w-3.5 text-ember-400" />
                Add Another Custom Pizza
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default CartPage;
