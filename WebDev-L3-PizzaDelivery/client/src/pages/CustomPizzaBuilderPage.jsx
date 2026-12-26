import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Flame,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import CustomPizzaPreview from '../components/builder/CustomPizzaPreview';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { fetchCustomizationOptions, saveCustomPizza } from '../services/api';
import { formatINR } from '../utils/pizzaMedia';

const STEPS = [
  { id: 1, title: 'Base', subtitle: 'Pick your artisan dough' },
  { id: 2, title: 'Sauce', subtitle: 'Pick your house sauce' },
  { id: 3, title: 'Cheese', subtitle: 'Select 1 or more cheeses' },
  { id: 4, title: 'Veggies', subtitle: 'Load fresh garden toppings' },
];

const CustomPizzaBuilderPage = () => {
  const [searchParams] = useSearchParams();
  const editKey = searchParams.get('edit');
  const navigate = useNavigate();

  const { items, addCustomPizza, updateCustomPizza, setIsOpen } = useCart();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [options, setOptions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [step, setStep] = useState(1);
  const [label, setLabel] = useState('');
  const [baseId, setBaseId] = useState('');
  const [sauceId, setSauceId] = useState('');
  const [cheeseIds, setCheeseIds] = useState([]);
  const [veggieIds, setVeggieIds] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [savingCraft, setSavingCraft] = useState(false);

  useEffect(() => {
    let active = true;
    fetchCustomizationOptions()
      .then((res) => {
        if (!active) return;
        setOptions(res.data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Unable to load customization ingredients.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Pre-fill builder when editing a custom pizza from the cart
  useEffect(() => {
    if (!editKey || !options) return;
    const target = items.find((i) => i.key === editKey && i.itemType === 'custom');
    if (!target || !target.customization) return;
    setLabel(target.name || '');
    setBaseId(target.customization.base?.id || '');
    setSauceId(target.customization.sauce?.id || '');
    setCheeseIds((target.customization.cheeses || []).map((c) => c.id));
    setVeggieIds((target.customization.veggies || []).map((v) => v.id));
    setQuantity(target.quantity || 1);
  }, [editKey, options, items]);

  const selected = useMemo(() => {
    if (!options) {
      return { base: null, sauce: null, cheeses: [], veggies: [], unitPrice: 0 };
    }
    const base = options.bases.find((b) => b.id === baseId) || null;
    const sauce = options.sauces.find((s) => s.id === sauceId) || null;
    const cheeses = options.cheeses.filter((c) => cheeseIds.includes(c.id));
    const veggies = options.veggies.filter((v) => veggieIds.includes(v.id));
    const unitPrice =
      (base?.price || 0) +
      (sauce?.price || 0) +
      cheeses.reduce((s, c) => s + c.price, 0) +
      veggies.reduce((s, v) => s + v.price, 0);
    return { base, sauce, cheeses, veggies, unitPrice };
  }, [options, baseId, sauceId, cheeseIds, veggieIds]);

  const toggleMulti = (id, setter) => {
    setter((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const canAdvanceFromStep = (currentStep) => {
    if (currentStep === 1 && !baseId) {
      showToast('Please choose a pizza base before continuing.', 'error');
      return false;
    }
    if (currentStep === 2 && !sauceId) {
      showToast('Please choose a house sauce before continuing.', 'error');
      return false;
    }
    if (currentStep === 3 && cheeseIds.length === 0) {
      showToast('Select at least one cheese option before continuing.', 'error');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!canAdvanceFromStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const handleReset = () => {
    setLabel('');
    setBaseId('');
    setSauceId('');
    setCheeseIds([]);
    setVeggieIds([]);
    setQuantity(1);
    setStep(1);
    if (editKey) navigate('/craft-studio', { replace: true });
    showToast('Builder reset to a fresh dough ball.', 'info');
  };

  const validateComplete = () => {
    if (!selected.base) {
      setStep(1);
      showToast('Please select a pizza base.', 'error');
      return false;
    }
    if (!selected.sauce) {
      setStep(2);
      showToast('Please select a sauce.', 'error');
      return false;
    }
    if (selected.cheeses.length === 0) {
      setStep(3);
      showToast('Please select at least one cheese.', 'error');
      return false;
    }
    return true;
  };

  const handleAddOrUpdateCart = async () => {
    if (!validateComplete()) return;
    setSubmitting(true);
    try {
      const payload = {
        label: label.trim() || `Custom ${selected.base.name}`,
        base: selected.base,
        sauce: selected.sauce,
        cheeses: selected.cheeses,
        veggies: selected.veggies,
        unitPrice: selected.unitPrice,
        quantity,
      };

      if (editKey) {
        await updateCustomPizza(editKey, payload);
        showToast('Custom pizza updated in your box!', 'success');
        navigate('/craft-studio', { replace: true });
      } else {
        await addCustomPizza(payload);
        showToast(`Added ${quantity}× "${payload.label}" to your box!`, 'success');
      }
      setIsOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update your cart.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveToProfile = async () => {
    if (!validateComplete()) return;
    if (!isAuthenticated) {
      showToast('Sign in to save custom pizzas to your profile.', 'info');
      navigate('/login', { state: { from: '/craft-studio' } });
      return;
    }
    setSavingCraft(true);
    try {
      await saveCustomPizza({
        label: label.trim() || `Custom ${selected.base.name}`,
        baseId,
        sauceId,
        cheeseIds,
        veggieIds,
      });
      showToast('Saved to your Profile crafts!', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save custom pizza.', 'error');
    } finally {
      setSavingCraft(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-7xl flex-col items-center justify-center gap-3 px-4 pt-28">
        <Loader2 className="h-9 w-9 animate-spin text-ember-400" />
        <p className="text-sm text-cream-400">Warming up the Custom Pizza Studio...</p>
      </div>
    );
  }

  if (error || !options) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-32 pb-16 text-center">
        <div className="glass-panel rounded-3xl p-10">
          <h1 className="font-display text-2xl text-cream-50">Studio API Offline</h1>
          <p className="mt-2 text-sm text-cream-400">{error || 'Unable to load options.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ember-500/35 bg-ember-500/10 px-3.5 py-1 text-xs font-semibold text-ember-400">
            <Sparkles className="h-3.5 w-3.5" />
            {editKey ? 'Editing Custom Pizza' : 'Interactive 4-Step Builder'}
          </span>
          <h1 className="mt-3 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
            Custom Pizza <span className="text-gradient-ember">Studio</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream-400 sm:text-base">
            Pick your dough, sauce, cheeses, and toppings. Prices are computed live and validated securely on the backend.
          </p>
        </div>

        <button type="button" onClick={handleReset} className="btn-glass px-4 py-2 text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Build
        </button>
      </div>

      {/* Stepper Bar */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STEPS.map((item) => {
          const isActive = step === item.id;
          const isComplete =
            (item.id === 1 && Boolean(baseId)) ||
            (item.id === 2 && Boolean(sauceId)) ||
            (item.id === 3 && cheeseIds.length > 0) ||
            (item.id === 4 && veggieIds.length > 0);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id <= step || (item.id === 2 && baseId) || (item.id === 3 && baseId && sauceId) || (item.id === 4 && baseId && sauceId && cheeseIds.length > 0)) {
                  setStep(item.id);
                } else {
                  canAdvanceFromStep(step);
                }
              }}
              className={`glass-panel flex items-center gap-3 rounded-2xl p-3.5 text-left transition ${
                isActive
                  ? 'border-ember-500/60 bg-ember-500/15 ring-1 ring-ember-500/30'
                  : 'hover:border-white/20'
              }`}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isActive
                    ? 'bg-ember-gradient text-cream-50 shadow-ember'
                    : isComplete
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-white/[0.08] text-cream-400'
                }`}
              >
                {isComplete && !isActive ? <Check className="h-4 w-4" /> : item.id}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-cream-50">{item.title}</p>
                <p className="truncate text-[11px] text-cream-400">{item.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Step Selection Panel */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              transition={{ duration: 0.24 }}
              className="glass-panel rounded-[2rem] p-6 sm:p-7"
            >
              {step === 1 && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-cream-50">
                    Step 1 — Choose Your Pizza Base
                  </h2>
                  <p className="mt-1 text-xs text-cream-400">Select 1 artisan base (6 options available)</p>
                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    {options.bases.map((base) => {
                      const active = baseId === base.id;
                      return (
                        <button
                          key={base.id}
                          type="button"
                          onClick={() => setBaseId(base.id)}
                          className={`relative rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-ember-500 bg-ember-500/15 ring-1 ring-ember-500/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-ember-500/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-semibold text-cream-50">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-white/25"
                                style={{ backgroundColor: base.crustColor }}
                              />
                              {base.name}
                            </span>
                            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-ember-300">
                              {base.tag}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-cream-400">{base.description}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-display text-lg font-semibold text-cream-50">
                              {formatINR(base.price)}
                            </span>
                            {active && <Check className="h-4 w-4 text-ember-400" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-cream-50">
                    Step 2 — Choose Your House Sauce
                  </h2>
                  <p className="mt-1 text-xs text-cream-400">Select 1 signature sauce (6 options available)</p>
                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    {options.sauces.map((sauce) => {
                      const active = sauceId === sauce.id;
                      return (
                        <button
                          key={sauce.id}
                          type="button"
                          onClick={() => setSauceId(sauce.id)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-ember-500 bg-ember-500/15 ring-1 ring-ember-500/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-ember-500/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="inline-flex items-center gap-2 font-semibold text-cream-50">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-white/25"
                                style={{ backgroundColor: sauce.color }}
                              />
                              {sauce.name}
                            </span>
                            {sauce.spice > 0 && (
                              <span className="flex items-center gap-0.5 text-tomato-400">
                                {Array.from({ length: sauce.spice }).map((_, i) => (
                                  <Flame key={i} className="h-3 w-3 fill-tomato-500" />
                                ))}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 text-xs text-cream-400">{sauce.description}</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="font-display text-lg font-semibold text-cream-50">
                              +{formatINR(sauce.price)}
                            </span>
                            {active && <Check className="h-4 w-4 text-ember-400" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-cream-50">
                    Step 3 — Blend Your Cheeses
                  </h2>
                  <p className="mt-1 text-xs text-cream-400">Multi-select allowed — choose at least 1 cheese</p>
                  <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                    {options.cheeses.map((cheese) => {
                      const active = cheeseIds.includes(cheese.id);
                      return (
                        <button
                          key={cheese.id}
                          type="button"
                          onClick={() => toggleMulti(cheese.id, setCheeseIds)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-amber-400 bg-amber-400/15 ring-1 ring-amber-400/40'
                              : 'border-white/10 bg-white/[0.03] hover:border-amber-400/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-2 font-semibold text-cream-50">
                              <span
                                className="h-3.5 w-3.5 rounded-full border border-white/25"
                                style={{ backgroundColor: cheese.color }}
                              />
                              {cheese.name}
                            </span>
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                active
                                  ? 'border-amber-400 bg-amber-400 text-charcoal-950'
                                  : 'border-white/25'
                              }`}
                            >
                              {active && <Check className="h-3 w-3" strokeWidth={3} />}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-cream-400">{cheese.description}</p>
                          <p className="mt-3 font-display text-lg font-semibold text-cream-50">
                            +{formatINR(cheese.price)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 className="font-display text-2xl font-semibold text-cream-50">
                    Step 4 — Add Fresh Vegetables
                  </h2>
                  <p className="mt-1 text-xs text-cream-400">Pick as many garden-fresh toppings as you like (optional)</p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {options.veggies.map((veg) => {
                      const active = veggieIds.includes(veg.id);
                      return (
                        <button
                          key={veg.id}
                          type="button"
                          onClick={() => toggleMulti(veg.id, setVeggieIds)}
                          className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition ${
                            active
                              ? 'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/35'
                              : 'border-white/10 bg-white/[0.03] hover:border-emerald-400/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-white/25"
                              style={{ backgroundColor: veg.color }}
                            />
                            <div>
                              <p className="text-sm font-semibold text-cream-50">{veg.name}</p>
                              <p className="text-xs text-cream-400">+{formatINR(veg.price)}</p>
                            </div>
                          </div>
                          <span
                            className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                              active
                                ? 'border-emerald-400 bg-emerald-400 text-charcoal-950'
                                : 'border-white/25'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Optional Custom Name */}
                  <div className="mt-6 border-t border-white/[0.08] pt-5">
                    <label htmlFor="craft-label" className="mb-1.5 block text-xs font-semibold text-cream-300">
                      Name Your Creation (optional)
                    </label>
                    <input
                      id="craft-label"
                      type="text"
                      maxLength={60}
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="e.g., Maitri's Truffle Ember"
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none"
                    />
                  </div>
                </>
              )}

              {/* Step Footer Navigation */}
              <div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1))}
                  className="btn-glass px-5 py-2.5 text-xs disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                {step < 4 ? (
                  <button type="button" onClick={handleNext} className="btn-ember px-6 py-2.5 text-xs">
                    Next Step
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleAddOrUpdateCart}
                    className="btn-ember px-6 py-2.5 text-xs disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ShoppingBag className="h-4 w-4" />
                    )}
                    {editKey ? 'Update Cart Item' : 'Add Custom Pizza'}
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right: Sticky Live Preview & Dynamic Order Total */}
        <div className="lg:col-span-5">
          <div className="glass-panel sticky top-24 rounded-[2rem] p-6">
            <h2 className="text-center font-display text-xl font-semibold text-cream-50">
              Live Craft Preview
            </h2>
            <p className="text-center text-xs text-cream-400">
              Updates instantly as you layer ingredients
            </p>

            <div className="mt-4">
              <CustomPizzaPreview
                base={selected.base}
                sauce={selected.sauce}
                cheeses={selected.cheeses}
                veggies={selected.veggies}
              />
            </div>

            {/* Price Breakdown */}
            <div className="mt-6 space-y-2 border-t border-white/[0.08] pt-4 text-xs">
              <div className="flex justify-between text-cream-300">
                <span>Base: {selected.base ? selected.base.name : 'Not selected'}</span>
                <span>{selected.base ? formatINR(selected.base.price) : '—'}</span>
              </div>
              <div className="flex justify-between text-cream-300">
                <span>Sauce: {selected.sauce ? selected.sauce.name : 'Not selected'}</span>
                <span>{selected.sauce ? formatINR(selected.sauce.price) : '—'}</span>
              </div>
              <div className="flex justify-between text-cream-300">
                <span>Cheeses ({selected.cheeses.length})</span>
                <span>
                  {formatINR(selected.cheeses.reduce((s, c) => s + c.price, 0))}
                </span>
              </div>
              <div className="flex justify-between text-cream-300">
                <span>Veggies ({selected.veggies.length})</span>
                <span>
                  {formatINR(selected.veggies.reduce((s, v) => s + v.price, 0))}
                </span>
              </div>
            </div>

            {/* Quantity & Total */}
            <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-cream-400">
                  Dynamic Total
                </span>
                <p className="font-display text-3xl font-semibold text-cream-50">
                  {formatINR(selected.unitPrice * quantity)}
                </p>
              </div>

              <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.05] px-2 py-1">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-cream-200 hover:bg-white/10"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-5 text-center text-sm font-bold text-cream-50">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(25, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-cream-200 hover:bg-white/10"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={handleAddOrUpdateCart}
                className="btn-ember w-full py-3.5 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingBag className="h-4 w-4" />
                )}
                {editKey ? 'Save Changes to Box' : `Add ${quantity} to Box`}
              </button>

              {!editKey && (
                <button
                  type="button"
                  disabled={savingCraft}
                  onClick={handleSaveToProfile}
                  className="btn-glass w-full py-2.5 text-xs disabled:opacity-60"
                >
                  {savingCraft ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" />
                  )}
                  Save Recipe to Profile
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomPizzaBuilderPage;
