import { motion } from 'framer-motion';
import { Flame, Layers, ShieldCheck, Truck } from 'lucide-react';

const pillars = [
  {
    icon: Layers,
    title: '48-Hour Cold Ferment',
    desc: 'Every dough ball rests slowly in temperature-controlled rooms for airy leopard-spotted crusts that stay crisp on delivery.',
    step: '01',
  },
  {
    icon: Flame,
    title: '485°C Stone Hearth',
    desc: 'Fired for ninety seconds inside a roaring volcanic-stone deck oven to blister mozzarella and lock in San Marzano sweetness.',
    step: '02',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Payments & Stock',
    desc: 'Built for true full-stack reliability: server-side Razorpay signature verification paired with atomic inventory deduction.',
    step: '03',
  },
  {
    icon: Truck,
    title: 'Live 3-Stage Tracking',
    desc: 'Follow your box from Order Received → In Kitchen → Sent to Delivery with real-time status pushes from the admin console.',
    step: '04',
  },
];

const CraftStorySection = () => (
  <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
    <div className="text-center">
      <span className="text-xs font-bold uppercase tracking-[0.22em] text-ember-400">
        Why Crust &amp; Craft
      </span>
      <h2 className="mt-2 font-display text-3xl font-semibold text-cream-50 sm:text-4xl lg:text-5xl">
        Crafted Like Art. <span className="text-gradient-ember">Engineered for Speed.</span>
      </h2>
    </div>

    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {pillars.map(({ icon: Icon, title, desc, step }, idx) => (
        <motion.div
          key={title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: idx * 0.08 }}
          className="glass-panel group relative overflow-hidden rounded-3xl p-6 transition hover:-translate-y-1 hover:border-ember-500/30"
        >
          <span className="absolute right-5 top-4 font-display text-5xl font-bold text-white/[0.04] transition group-hover:text-ember-500/10">
            {step}
          </span>
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ember-500/15 text-ember-400 ring-1 ring-ember-500/25">
            <Icon className="h-5 w-5" />
          </span>
          <h3 className="mt-5 font-display text-xl font-semibold text-cream-50">{title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-cream-400">{desc}</p>
        </motion.div>
      ))}
    </div>
  </section>
);

export default CraftStorySection;
