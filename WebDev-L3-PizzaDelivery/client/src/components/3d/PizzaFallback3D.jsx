import { useState } from 'react';
import { motion } from 'framer-motion';
import margheritaImg from '../../assets/pizzas/margherita.jpg';

/**
 * Graceful CSS-3D interactive pizza fallback shown if WebGL is unavailable,
 * fails to initialize, or when the user switches to Studio Photo View.
 */
const PizzaFallback3D = ({ caption = 'Studio 3D Tilt View' }) => {
  const [tilt, setTilt] = useState({ rotateX: 8, rotateY: -6 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: -y * 22,
      rotateY: x * 22,
    });
  };

  const resetTilt = () => setTilt({ rotateX: 8, rotateY: -6 });

  return (
    <div
      className="pizza-3d-stage relative flex h-full w-full items-center justify-center p-4 sm:p-6"
      onMouseMove={handleMove}
      onMouseLeave={resetTilt}
    >
      {/* Glowing ember aura rings */}
      <div className="pointer-events-none absolute h-64 w-64 rounded-full bg-ember-500/20 blur-3xl sm:h-80 sm:w-80" />
      <div className="pointer-events-none absolute h-[84%] w-[84%] max-w-[390px] max-h-[390px] animate-spin-slow rounded-full border border-dashed border-ember-500/25" />

      <motion.div
        className="pizza-3d-disc relative aspect-square w-[82%] max-w-[360px] rounded-full p-2.5"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
          background:
            'radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(16,14,12,0.85) 68%, rgba(250,245,238,0.12) 100%)',
          boxShadow: '0 40px 80px -15px rgba(0,0,0,0.88), 0 0 60px -10px rgba(249,115,22,0.35)',
        }}
      >
        <img
          src={margheritaImg}
          alt="Wood-fired artisan Margherita pizza"
          className="h-full w-full rounded-full object-cover shadow-inner ring-1 ring-white/15"
          loading="eager"
        />
      </motion.div>

      <span className="glass-pill absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-medium text-cream-300">
        {caption}
      </span>
    </div>
  );
};

export default PizzaFallback3D;
