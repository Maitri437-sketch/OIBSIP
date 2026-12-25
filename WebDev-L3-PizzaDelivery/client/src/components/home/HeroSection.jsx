import { motion } from 'framer-motion';
import { ArrowRight, Flame, ShieldCheck, Sparkles, Star, Timer } from 'lucide-react';
import { Link } from 'react-router-dom';
import PizzaScene from '../3d/PizzaScene';

const stats = [
  { label: 'Oven Heat', value: '485°C', icon: Flame },
  { label: 'Dough Ferment', value: '48 hrs', icon: Timer },
  { label: 'Guest Rating', value: '4.9/5', icon: Star },
  { label: 'Verified Flow', value: 'Day 1 Live', icon: ShieldCheck },
];

const HeroSection = () => (
  <section className="relative pt-28 pb-16 sm:pt-32 lg:pt-36 lg:pb-24">
    {/* Decorative warm gradient orbs */}
    <div className="pointer-events-none absolute -top-24 left-1/4 h-[420px] w-[420px] rounded-full bg-ember-600/15 blur-[130px]" />
    <div className="pointer-events-none absolute right-0 top-1/3 h-[340px] w-[340px] rounded-full bg-tomato-600/12 blur-[120px]" />

    <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6 lg:px-8">
      {/* Left Copy Column */}
      <div className="relative z-10 lg:col-span-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 rounded-full border border-ember-500/30 bg-ember-500/10 px-4 py-1.5 text-xs font-semibold text-ember-400 backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Wood-Fired Artistry · Interactive 3D Experience
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mt-6 font-display text-4xl font-semibold leading-[1.06] tracking-tight text-cream-50 sm:text-5xl lg:text-[4.15rem]"
        >
          Blistered Fire.{' '}
          <span className="text-gradient-ember block sm:inline">Crafted in 3D.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-cream-300 sm:text-lg"
        >
          Hand-stretched 48-hour sourdough crust, San Marzano tomatoes, and fresh buffalo mozzarella —
          reimagined as a luxury full-stack ordering, customization, and kitchen-tracking experience.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24 }}
          className="mt-8 flex flex-wrap items-center gap-3.5"
        >
          <Link to="/menu" className="btn-ember px-7 py-3.5 text-sm">
            Explore Signature Menu
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/craft-studio" className="btn-glass px-7 py-3.5 text-sm">
            Preview Custom Builder
          </Link>
        </motion.div>

        {/* Glass Metrics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.32 }}
          className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass-panel rounded-2xl px-3.5 py-3">
              <div className="flex items-center gap-1.5 text-ember-400">
                <Icon className="h-3.5 w-3.5" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cream-400">
                  {label}
                </span>
              </div>
              <p className="mt-1 font-display text-lg font-semibold text-cream-50 sm:text-xl">
                {value}
              </p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right Interactive 3D Pizza Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        className="relative lg:col-span-6"
      >
        <div className="relative mx-auto max-w-xl">
          <PizzaScene />

          {/* Floating Glass Callout 1 */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            className="glass-panel absolute left-0 top-6 hidden rounded-2xl px-4 py-2.5 sm:block"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ember-400">
              Signature Pick
            </p>
            <p className="mt-0.5 text-sm font-semibold text-cream-50">Inferno Diavola</p>
          </motion.div>

          {/* Floating Glass Callout 2 */}
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="glass-panel absolute bottom-16 right-0 hidden items-center gap-2.5 rounded-2xl px-4 py-2.5 sm:flex"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <Timer className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-bold text-cream-50">Hot Delivery</p>
              <p className="text-[11px] text-cream-400">Avg. 24 mins to door</p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  </section>
);

export default HeroSection;
