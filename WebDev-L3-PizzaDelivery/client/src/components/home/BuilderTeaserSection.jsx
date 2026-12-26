import { motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import truffleImg from '../../assets/pizzas/truffle_mushroom.jpg';

const steps = [
  '5+ Artisan Bases (Sourdough, Thin Crispy, Cheese Burst, Multigrain, Gluten-Free)',
  '5+ House Sauces (San Marzano, Garlic White, Basil Pesto, Smoky BBQ, Arrabbiata)',
  'Multi-Cheese Blending (Mozzarella, Burrata, Smoked Gouda, Fontina, Parmesan)',
  'Fresh Vegetable & Herb Finishers with live price & preview calculation',
];

const BuilderTeaserSection = () => (
  <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55 }}
      className="glass-panel relative overflow-hidden rounded-[2.25rem] p-6 sm:p-10 lg:p-12"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-ember-500/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-tomato-600/15 blur-[100px]" />

      <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-ember-500/35 bg-ember-500/10 px-3.5 py-1 text-xs font-semibold text-ember-400">
            <Sparkles className="h-3.5 w-3.5" />
            Live Now · Interactive Studio
          </span>
          <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-cream-50 sm:text-4xl lg:text-5xl">
            Design Your Own <span className="text-gradient-ember">Masterpiece</span>
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream-300 sm:text-base">
            Our interactive 4-step Custom Pizza Studio lets you pair crusts, sauces, cheeses, and toppings with real-time dynamic pricing synced straight to your MongoDB cart.
          </p>

          <ul className="mt-6 space-y-2.5">
            {steps.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-cream-200">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ember-500/20 text-ember-400">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/craft-studio" className="btn-ember px-7 py-3.5">
              Launch Custom Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/about" className="btn-glass px-6 py-3.5">
              View 5-Day Roadmap
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-sm">
            <div className="absolute -inset-3 rounded-[2rem] bg-ember-gradient opacity-20 blur-2xl" />
            <img
              src={truffleImg}
              alt="Truffle Funghi Royale artisan pizza"
              className="relative aspect-square w-full rounded-[2rem] object-cover ring-1 ring-white/15 shadow-2xl"
              loading="lazy"
            />
            <div className="glass-panel absolute -bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl px-4 py-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ember-400">
                  Sample Custom Build
                </p>
                <p className="text-sm font-semibold text-cream-50">Sourdough · Truffle · 3 Cheeses</p>
              </div>
              <span className="font-display text-lg font-semibold text-cream-50">₹589</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  </section>
);

export default BuilderTeaserSection;
