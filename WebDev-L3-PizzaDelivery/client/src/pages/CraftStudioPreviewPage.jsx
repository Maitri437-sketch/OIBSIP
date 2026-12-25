import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext';

const previewSteps = [
  {
    step: 'Step 01',
    title: 'Choose Your Base',
    items: ['48h Sourdough', 'Thin Crispy Artisan', 'Cheese Burst Rim', 'Whole Multigrain', 'Gluten-Free Almond'],
  },
  {
    step: 'Step 02',
    title: 'Choose Your Sauce',
    items: ['San Marzano Red', 'Roasted Garlic White', 'Genovese Basil Pesto', 'Smoky Ember BBQ', 'Spicy Arrabbiata'],
  },
  {
    step: 'Step 03',
    title: 'Blend Your Cheeses',
    items: ['Buffalo Mozzarella', 'Creamy Burrata', 'Smoked Gouda', 'Aged Fontina', 'Parmigiano Crisps'],
  },
  {
    step: 'Step 04',
    title: 'Finish With Veggies',
    items: ['Cremini Mushrooms', 'Charred Jalapeños', 'Kalamata Olives', 'Cherry Tomatoes', 'Caramelized Onions'],
  },
];

const CraftStudioPreviewPage = () => {
  const { showToast } = useToast();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl"
      >
        <span className="inline-flex items-center gap-1.5 rounded-full border border-ember-500/35 bg-ember-500/10 px-3.5 py-1 text-xs font-semibold text-ember-400">
          <Sparkles className="h-3.5 w-3.5" />
          Day 2 Milestone Preview
        </span>
        <h1 className="mt-4 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
          Custom Pizza <span className="text-gradient-ember">Studio</span>
        </h1>
        <p className="mt-4 text-base leading-relaxed text-cream-300">
          The full interactive 4-step builder — complete with dynamic pricing, quantity controls, edit/remove actions,
          validation, and authenticated MongoDB cart sync — is scheduled for <strong>Day 2</strong> alongside JWT authentication
          and Nodemailer email verification.
        </p>
      </motion.div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {previewSteps.map((group, idx) => (
          <motion.div
            key={group.step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="glass-panel rounded-3xl p-6"
          >
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-ember-400">
              {group.step}
            </span>
            <h2 className="mt-1 font-display text-xl font-semibold text-cream-50">{group.title}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-300">
              {group.items.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-ember-500/80" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link to="/menu" className="btn-ember">
          Order From Signature Menu
          <ArrowRight className="h-4 w-4" />
        </Link>
        <button
          type="button"
          onClick={() =>
            showToast(
              'Ready to start Day 2 when you commit Day 1! Custom Builder & Auth go live next.',
              'info',
              4000
            )
          }
          className="btn-glass"
        >
          When Does Builder Go Live?
        </button>
      </div>
    </div>
  );
};

export default CraftStudioPreviewPage;
