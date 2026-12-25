import { motion } from 'framer-motion';
import { Clock, Eye, Flame, Plus, Star } from 'lucide-react';
import { formatINR, getPizzaImage } from '../../utils/pizzaMedia';

const PizzaCard = ({ pizza, onQuickView, onAddToCart, index = 0 }) => {
  const imageSrc = getPizzaImage(pizza);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      className="group glass-panel relative flex h-full flex-col overflow-hidden rounded-3xl p-3.5 transition-all duration-300 hover:-translate-y-1.5 hover:border-ember-500/35"
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-charcoal-950">
        <img
          src={imageSrc}
          alt={pizza.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/75 via-transparent to-charcoal-950/25" />

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
              pizza.isVeg
                ? 'border-emerald-400/30 bg-emerald-950/70 text-emerald-300'
                : 'border-tomato-400/30 bg-red-950/70 text-tomato-300'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                pizza.isVeg ? 'bg-emerald-400' : 'bg-tomato-400'
              }`}
            />
            {pizza.isVeg ? 'Veg' : 'Non-Veg'}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-charcoal-950/70 px-2.5 py-1 text-xs font-semibold text-cream-100 backdrop-blur-md">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {pizza.rating.toFixed(1)}
          </span>
        </div>

        {/* Hover Quick View Trigger */}
        <button
          type="button"
          onClick={() => onQuickView(pizza)}
          className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/15 bg-charcoal-950/80 px-3.5 py-1.5 text-xs font-semibold text-cream-100 opacity-0 backdrop-blur-md transition-all duration-300 hover:border-ember-400/60 hover:bg-ember-600/80 group-hover:opacity-100 focus:opacity-100"
        >
          <Eye className="h-3.5 w-3.5" />
          Quick View
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col px-1.5 pt-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ember-400">
              {pizza.category}
            </span>
            <h3 className="mt-0.5 font-display text-xl font-semibold leading-tight text-cream-50">
              {pizza.name}
            </h3>
          </div>
          {pizza.spiceLevel > 0 && (
            <div
              className="mt-1 flex items-center gap-0.5 rounded-full bg-tomato-600/15 px-2 py-1"
              title={`Spice level ${pizza.spiceLevel}/3`}
            >
              {Array.from({ length: pizza.spiceLevel }).map((_, i) => (
                <Flame key={i} className="h-3 w-3 fill-tomato-500 text-tomato-400" />
              ))}
            </div>
          )}
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-cream-400">
          {pizza.description}
        </p>

        <div className="mt-3 flex items-center gap-3 text-xs text-cream-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-ember-400/80" />
            {pizza.prepTime}
          </span>
          <span>·</span>
          <span>{pizza.calories}</span>
        </div>

        {/* Footer price + CTA */}
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5">
          <div>
            <span className="block font-display text-2xl font-semibold text-cream-50">
              {formatINR(pizza.price)}
            </span>
            {pizza.originalPrice && (
              <span className="text-xs text-cream-500 line-through">
                {formatINR(pizza.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(pizza)}
            className="btn-ember px-4 py-2.5 text-xs"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default PizzaCard;
