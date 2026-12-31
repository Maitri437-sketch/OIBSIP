import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Flame, Mail, MapPin, Phone } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const Footer = () => {
  const [email, setEmail] = useState('');
  const { showToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setEmail('');
    showToast('Welcome to the Crust & Craft tasting list!', 'success');
  };

  return (
    <footer className="relative mt-24 border-t border-white/[0.07] bg-charcoal-950/90">
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-gradient-to-t from-ember-600/[0.07] to-transparent" />
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ember-gradient shadow-ember">
                <Flame className="h-5 w-5 text-cream-50" />
              </span>
              <span className="font-display text-2xl font-semibold text-cream-50">
                Crust <span className="text-ember-400">&amp;</span> Craft
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream-400">
              Artisanal 48-hour cold-fermented sourdough pizzas blistered at 485°C, paired with an interactive 3D
              showcase and real-time kitchen tracking.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-cream-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Oasis Infobyte Level 3 · Day 1 Foundation
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-cream-200">Explore</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream-400">
                <li>
                  <Link to="/" className="transition hover:text-ember-400">
                    Home Experience
                  </Link>
                </li>
                <li>
                  <Link to="/menu" className="transition hover:text-ember-400">
                    Signature Menu
                  </Link>
                </li>
                <li>
                  <Link to="/craft-studio" className="transition hover:text-ember-400">
                    Custom Pizza Studio
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="transition hover:text-ember-400">
                    Our Craft &amp; Roadmap
                  </Link>
                </li>
                <li>
                  <Link to="/admin/login" className="transition hover:text-ember-400">
                    Admin Portal
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-cream-200">Kitchen</h3>
              <ul className="mt-4 space-y-3 text-sm text-cream-400">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ember-400" />
                  <span>42 Ember Lane, Indiranagar, Bengaluru</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-ember-400" />
                  <span>Daily · 11:00 AM – 11:30 PM</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-ember-400" />
                  <span>+91 98000 42420 (Demo)</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-cream-200">Fresh From The Oven</h3>
            <p className="mt-4 text-sm text-cream-400">
              Get seasonal truffle drops, chef specials, and tasting-night invites delivered to your inbox.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-cream-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-full border border-white/10 bg-white/[0.05] py-2.5 pl-10 pr-4 text-sm text-cream-100 placeholder:text-cream-500 focus:border-ember-500/60 focus:outline-none focus:ring-2 focus:ring-ember-500/20"
                  aria-label="Email address for newsletter"
                />
              </div>
              <button type="submit" className="btn-ember shrink-0 px-5 py-2.5 text-xs">
                Join
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-cream-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Crust &amp; Craft – 3D Pizza Experience. Built for Oasis Infobyte Internship.</p>
          <p>React · Vite · Three.js · Tailwind · Node.js · Express · MongoDB</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
