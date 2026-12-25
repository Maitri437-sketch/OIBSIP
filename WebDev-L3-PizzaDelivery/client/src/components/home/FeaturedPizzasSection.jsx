import { ArrowRight, Database, RefreshCw, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PizzaCard from '../pizza/PizzaCard';
import PizzaSkeleton from '../pizza/PizzaSkeleton';

const CATEGORIES = ['All', 'Classic', 'Gourmet', 'Spicy', 'Signature', 'Cheese Lovers'];

const FeaturedPizzasSection = ({
  pizzas,
  loading,
  error,
  source,
  notice,
  activeCategory,
  onCategoryChange,
  onRetry,
  onQuickView,
  onAddToCart,
}) => (
  <section id="featured-menu" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    {/* Header */}
    <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
          Wood-Fired Collection
        </span>
        <h2 className="mt-2 font-display text-3xl font-semibold text-cream-50 sm:text-4xl lg:text-5xl">
          Signature <span className="text-gradient-ember">Pizzas</span>
        </h2>
        <p className="mt-3 max-w-xl text-sm text-cream-400 sm:text-base">
          Fetched directly from the Express API. Click any pizza to inspect crafted ingredients or add it to your box.
        </p>
      </div>

      <Link to="/menu" className="btn-glass shrink-0 self-start md:self-auto">
        View Full Menu
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>

    {/* Honest Data-Source Banner */}
    {!loading && !error && source === 'seed-preview' && notice && (
      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-200">
        <Database className="h-4 w-4 shrink-0 text-amber-400" />
        <span className="flex-1">
          <strong className="font-semibold">Development Seed Preview:</strong> {notice}
        </span>
        <Link
          to="/about"
          className="font-semibold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:text-amber-100"
        >
          API Status
        </Link>
      </div>
    )}

    {/* Category Filter Pills */}
    <div className="mt-8 flex flex-wrap items-center gap-2">
      {CATEGORIES.map((category) => (
        <button
          key={category}
          type="button"
          onClick={() => onCategoryChange(category)}
          className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
            activeCategory === category
              ? 'bg-ember-gradient text-cream-50 shadow-ember'
              : 'border border-white/10 bg-white/[0.04] text-cream-300 hover:border-ember-500/40 hover:text-cream-50'
          }`}
        >
          {category}
        </button>
      ))}
    </div>

    {/* Grid States */}
    {loading ? (
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <PizzaSkeleton key={idx} />
        ))}
      </div>
    ) : error ? (
      <div className="glass-panel mt-8 flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-tomato-600/20 text-tomato-400">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h3 className="mt-4 font-display text-2xl text-cream-50">Backend API Unreachable</h3>
        <p className="mt-2 max-w-md text-sm text-cream-400">
          {error}. Make sure the Express server is running on port 5000 (<code className="rounded bg-white/10 px-1.5 py-0.5 text-ember-300">npm run dev</code> in <code className="rounded bg-white/10 px-1.5 py-0.5 text-ember-300">server/</code>).
        </p>
        <button type="button" onClick={onRetry} className="btn-ember mt-6 px-5 py-2.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry Connection
        </button>
      </div>
    ) : pizzas.length === 0 ? (
      <div className="glass-panel mt-8 rounded-3xl px-6 py-14 text-center">
        <h3 className="font-display text-2xl text-cream-50">No pizzas in this category yet</h3>
        <p className="mt-2 text-sm text-cream-400">Switch back to &quot;All&quot; to browse our full wood-fired collection.</p>
        <button
          type="button"
          onClick={() => onCategoryChange('All')}
          className="btn-glass mt-5 text-xs"
        >
          Show All Pizzas
        </button>
      </div>
    ) : (
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pizzas.map((pizza, index) => (
          <PizzaCard
            key={pizza._id || pizza.slug}
            pizza={pizza}
            index={index}
            onQuickView={onQuickView}
            onAddToCart={onAddToCart}
          />
        ))}
      </div>
    )}
  </section>
);

export default FeaturedPizzasSection;
