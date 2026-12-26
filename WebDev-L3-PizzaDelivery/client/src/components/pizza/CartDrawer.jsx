import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Pencil, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatINR, getPizzaImage } from '../../utils/pizzaMedia';

const CartDrawer = () => {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, clearCart, summary, syncedToServer } =
    useCart();
  const { showToast } = useToast();

  const freeDeliveryRemaining = Math.max(0, 699 - summary.subtotal);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="glass-panel fixed inset-y-0 right-0 z-[75] flex w-full max-w-md flex-col rounded-none border-y-0 border-r-0 sm:rounded-l-[2rem]"
            aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ember-500/15 text-ember-400">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-cream-50">Your Box</h2>
                  <p className="text-xs text-cream-400">
                    {summary.count} {summary.count === 1 ? 'pizza' : 'pizzas'} ·{' '}
                    {syncedToServer ? 'Synced to Account' : 'Local Cart'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-cream-300 transition hover:bg-white/10 hover:text-cream-50"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Free Delivery Progress */}
            {items.length > 0 && (
              <div className="border-b border-white/[0.06] bg-white/[0.02] px-6 py-3">
                <p className="text-xs text-cream-300">
                  {freeDeliveryRemaining === 0
                    ? 'You unlocked complimentary hot delivery!'
                    : `Add ${formatINR(freeDeliveryRemaining)} more for free delivery`}
                </p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-ember-gradient transition-all duration-500"
                    style={{ width: `${Math.min(100, (summary.subtotal / 699) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-ember-400">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-xl text-cream-50">Your pizza box is empty</h3>
                  <p className="mt-2 max-w-xs text-sm text-cream-400">
                    Add wood-fired signatures or build a custom creation in our 4-step studio.
                  </p>
                  <div className="mt-6 flex flex-col gap-2">
                    <Link
                      to="/menu"
                      onClick={() => setIsOpen(false)}
                      className="btn-ember px-6 py-2.5 text-xs"
                    >
                      Explore Menu
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      to="/craft-studio"
                      onClick={() => setIsOpen(false)}
                      className="btn-glass px-6 py-2.5 text-xs"
                    >
                      Build Custom Pizza
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {items.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-start gap-3.5 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3"
                    >
                      <img
                        src={getPizzaImage(item)}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-semibold text-cream-50">{item.name}</h3>
                        <p className="text-xs text-cream-400">{formatINR(item.price)} each</p>
                        {item.itemType === 'custom' && item.customization && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-cream-500">
                            {item.customization.base?.name} · {item.customization.sauce?.name}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-charcoal-950/60 px-1.5 py-0.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, -1)}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-cream-300 hover:bg-white/10"
                              aria-label={`Remove one ${item.name}`}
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
                              aria-label={`Add one more ${item.name}`}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          {item.itemType === 'custom' && (
                            <Link
                              to={`/craft-studio?edit=${encodeURIComponent(item.key)}`}
                              onClick={() => setIsOpen(false)}
                              className="rounded-full p-1.5 text-ember-400 transition hover:bg-ember-500/15"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              removeItem(item.key);
                              showToast(`Removed ${item.name}`, 'info');
                            }}
                            className="ml-auto rounded-full p-1.5 text-cream-500 transition hover:bg-tomato-600/20 hover:text-tomato-400"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="shrink-0 font-display text-base font-semibold text-cream-100">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Order Summary Footer */}
            {items.length > 0 && (
              <div className="border-t border-white/[0.08] bg-charcoal-950/70 px-6 py-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-cream-400">
                    <span>Subtotal</span>
                    <span>{formatINR(summary.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-cream-400">
                    <span>Estimated GST (5%)</span>
                    <span>{formatINR(summary.tax)}</span>
                  </div>
                  <div className="flex justify-between text-cream-400">
                    <span>Delivery</span>
                    <span className={summary.deliveryFee === 0 ? 'font-medium text-emerald-400' : ''}>
                      {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/[0.08] pt-3 font-display text-xl font-semibold text-cream-50">
                    <span>Estimated Total</span>
                    <span>{formatINR(summary.total)}</span>
                  </div>
                </div>

                <Link
                  to="/cart"
                  onClick={() => setIsOpen(false)}
                  className="btn-ember mt-4 w-full py-3.5"
                >
                  Open Full Cart Summary
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    showToast('Cart cleared.', 'info');
                  }}
                  className="mt-2.5 w-full rounded-full py-1.5 text-xs font-medium text-cream-500 transition hover:text-tomato-400"
                >
                  Clear Cart
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
