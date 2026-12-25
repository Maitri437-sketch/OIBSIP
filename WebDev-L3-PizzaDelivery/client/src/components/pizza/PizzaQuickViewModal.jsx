import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock, Flame, Minus, Plus, ShoppingBag, Star, X } from 'lucide-react';
import { formatINR, getPizzaImage } from '../../utils/pizzaMedia';

const PizzaQuickViewModal = ({ pizza, onClose, onAddToCart }) => {
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setQty(1);
  }, [pizza]);

  useEffect(() => {
    if (!pizza) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pizza, onClose]);

  return (
    <AnimatePresence>
      {pizza && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={pizza.name}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative grid w-full max-w-3xl overflow-hidden rounded-[2rem] md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-charcoal-950/70 text-cream-100 transition hover:bg-ember-500"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative aspect-square bg-charcoal-950 md:aspect-auto">
              <img
                src={getPizzaImage(pizza)}
                alt={pizza.name}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold text-cream-100">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {pizza.rating.toFixed(1)} ({pizza.reviewCount})
                </span>
                <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-cream-200">
                  <Clock className="h-3.5 w-3.5 text-ember-400" />
                  {pizza.prepTime}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-ember-400">
                    {pizza.category}
                  </span>
                  {pizza.spiceLevel > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-tomato-400">
                      {Array.from({ length: pizza.spiceLevel }).map((_, i) => (
                        <Flame key={i} className="h-3 w-3 fill-tomato-500" />
                      ))}
                    </span>
                  )}
                </div>

                <h2 className="mt-1 font-display text-3xl font-semibold text-cream-50">
                  {pizza.name}
                </h2>
                <p className="mt-1 text-xs font-medium text-cream-400">{pizza.size} · {pizza.calories}</p>
                <p className="mt-4 text-sm leading-relaxed text-cream-300">{pizza.description}</p>

                <div className="mt-5">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-cream-400">
                    Crafted Ingredients
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {pizza.ingredients.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-cream-200"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-4 border-t border-white/[0.08] pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-cream-400">Total</span>
                    <span className="block font-display text-3xl font-semibold text-cream-50">
                      {formatINR(pizza.price * qty)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 rounded-full border border-white/12 bg-white/[0.05] px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-cream-200 transition hover:bg-white/10"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-cream-50">{qty}</span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full text-cream-200 transition hover:bg-white/10"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(pizza, qty);
                    onClose();
                  }}
                  className="btn-ember w-full py-3.5"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add {qty} to Cart — {formatINR(pizza.price * qty)}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PizzaQuickViewModal;
