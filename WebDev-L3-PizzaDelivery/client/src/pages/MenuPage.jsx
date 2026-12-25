import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Database, Leaf, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import PizzaCard from '../components/pizza/PizzaCard';
import PizzaSkeleton from '../components/pizza/PizzaSkeleton';
import PizzaQuickViewModal from '../components/pizza/PizzaQuickViewModal';
import { fetchPizzas } from '../services/api';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const CATEGORIES = ['All', 'Classic', 'Gourmet', 'Spicy', 'Signature', 'Cheese Lovers'];

const MenuPage = () => {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [source, setSource] = useState('');
  const [notice, setNotice] = useState('');

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [vegOnly, setVegOnly] = useState(false);
  const [sort, setSort] = useState('popular');
  const [selectedPizza, setSelectedPizza] = useState(null);

  const { addItem } = useCart();
  const { showToast } = useToast();

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sort };
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      if (vegOnly) params.veg = 'true';

      const response = await fetchPizzas(params);
      setPizzas(response.data || []);
      setSource(response.source || '');
      setNotice(response.notice || '');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  }, [category, search, vegOnly, sort]);

  useEffect(() => {
    const timer = window.setTimeout(loadMenu, 220);
    return () => window.clearTimeout(timer);
  }, [loadMenu]);

  const handleResetFilters = () => {
    setCategory('All');
    setSearch('');
    setVegOnly(false);
    setSort('popular');
  };

  const handleAddToCart = (pizza, qty = 1) => {
    addItem(pizza, qty);
    showToast(`Added ${qty}× ${pizza.name} to your box`, 'success');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
          Full Artisan Catalog
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
          Wood-Fired <span className="text-gradient-ember">Menu</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-cream-400 sm:text-base">
          Search, filter by category or vegetarian preference, and sort by rating or price — powered directly by our REST API.
        </p>
      </motion.div>

      {/* Honest Data-Source Banner */}
      {!loading && !error && source === 'seed-preview' && notice && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] px-4 py-3 text-xs text-amber-200">
          <Database className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="flex-1">{notice}</span>
          <Link to="/about" className="font-semibold underline underline-offset-4">
            Check API Health
          </Link>
        </div>
      )}

      {/* Search & Controls Panel */}
      <div className="glass-panel mt-8 space-y-4 rounded-3xl p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pizzas, sauces, truffle, basil..."
              className="w-full rounded-full border border-white/10 bg-white/[0.05] py-2.5 pl-11 pr-10 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none focus:ring-2 focus:ring-ember-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-cream-400 hover:bg-white/10 hover:text-cream-100"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setVegOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                vegOnly
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/10 bg-white/[0.04] text-cream-300 hover:border-emerald-400/40'
              }`}
            >
              <Leaf className="h-3.5 w-3.5" />
              Pure Veg
            </button>

            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-ember-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="bg-transparent text-xs font-semibold text-cream-100 focus:outline-none"
                aria-label="Sort pizzas"
              >
                <option value="popular" className="bg-charcoal-900">Popular</option>
                <option value="rating" className="bg-charcoal-900">Top Rated</option>
                <option value="price_asc" className="bg-charcoal-900">Price: Low to High</option>
                <option value="price_desc" className="bg-charcoal-900">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-3.5">
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                category === item
                  ? 'bg-ember-gradient text-cream-50 shadow-ember'
                  : 'bg-white/[0.04] text-cream-300 hover:bg-white/[0.09] hover:text-cream-50'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <PizzaSkeleton key={idx} />
          ))}
        </div>
      ) : error ? (
        <div className="glass-panel mt-10 rounded-3xl px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-cream-50">Could not reach the menu API</h2>
          <p className="mt-2 text-sm text-cream-400">{error}</p>
          <button type="button" onClick={loadMenu} className="btn-ember mt-6 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : pizzas.length === 0 ? (
        <div className="glass-panel mt-10 rounded-3xl px-6 py-16 text-center">
          <h2 className="font-display text-2xl text-cream-50">No matching pizzas found</h2>
          <p className="mt-2 text-sm text-cream-400">
            Try clearing your search or switching category filters.
          </p>
          <button type="button" onClick={handleResetFilters} className="btn-glass mt-6 text-xs">
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-cream-400">
            Showing <span className="font-semibold text-cream-100">{pizzas.length}</span> artisan{' '}
            {pizzas.length === 1 ? 'pizza' : 'pizzas'}
          </p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pizzas.map((pizza, index) => (
              <PizzaCard
                key={pizza._id || pizza.slug}
                pizza={pizza}
                index={index}
                onQuickView={setSelectedPizza}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </>
      )}

      <PizzaQuickViewModal
        pizza={selectedPizza}
        onClose={() => setSelectedPizza(null)}
        onAddToCart={handleAddToCart}
      />
    </div>
  );
};

export default MenuPage;
