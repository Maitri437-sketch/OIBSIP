import { motion } from 'framer-motion';

const TOPPING_SPOTS = [
  [112, 86],
  [178, 84],
  [216, 134],
  [192, 200],
  [124, 212],
  [82, 166],
  [148, 126],
  [164, 174],
  [104, 128],
  [196, 162],
  [146, 80],
  [150, 198],
];

/**
 * Interactive top-down layered pizza preview that visually reflects
 * the user's selected crust base, sauce, cheeses, and vegetables in real time.
 */
const CustomPizzaPreview = ({ base, sauce, cheeses = [], veggies = [] }) => {
  const crustColor = base?.crustColor || '#3D3129';
  const rimColor = base?.rimColor || '#261E18';
  const sauceColor = sauce?.color || 'rgba(120, 95, 80, 0.25)';

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative flex aspect-square w-full max-w-[320px] items-center justify-center">
        {/* Warm glow behind pizza */}
        <div
          className="pointer-events-none absolute inset-6 rounded-full blur-3xl transition-colors duration-500"
          style={{
            background: sauce
              ? `${sauceColor}55`
              : 'rgba(249, 115, 22, 0.16)',
          }}
        />

        <motion.svg
          viewBox="0 0 300 300"
          className="relative h-full w-full drop-shadow-[0_28px_40px_rgba(0,0,0,0.75)]"
          animate={{ rotate: [0, 1.5, 0, -1.5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <radialGradient id="crustGrad" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor={crustColor} />
              <stop offset="78%" stopColor={crustColor} />
              <stop offset="100%" stopColor={rimColor} />
            </radialGradient>
            <radialGradient id="sauceGrad" cx="45%" cy="42%" r="55%">
              <stop offset="0%" stopColor={sauceColor} />
              <stop offset="100%" stopColor={sauceColor} stopOpacity="0.88" />
            </radialGradient>
          </defs>

          {/* Outer wooden peel ring shadow */}
          <circle cx="150" cy="150" r="142" fill="#120F0D" stroke="rgba(250,245,238,0.08)" strokeWidth="1.5" />

          {/* Crust Base */}
          <circle
            cx="150"
            cy="150"
            r="128"
            fill="url(#crustGrad)"
            stroke={rimColor}
            strokeWidth="6"
          />

          {/* Subtle blister marks on crust */}
          {base &&
            [0, 35, 72, 118, 165, 210, 248, 294, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <circle
                  key={deg}
                  cx={150 + Math.cos(rad) * 114}
                  cy={150 + Math.sin(rad) * 114}
                  r={deg % 2 === 0 ? 4.5 : 3}
                  fill="rgba(35, 18, 8, 0.36)"
                />
              );
            })}

          {/* Sauce Layer */}
          <circle
            cx="150"
            cy="150"
            r="102"
            fill={sauce ? 'url(#sauceGrad)' : 'rgba(250,245,238,0.05)'}
          />

          {/* Melted Cheese Blends */}
          {cheeses.map((cheese, cIdx) => (
            <g key={cheese.id} opacity="0.88">
              {[0, 1, 2, 3, 4, 5, 6].map((pIdx) => {
                const angle = ((cIdx * 28 + pIdx * 51) * Math.PI) / 180;
                const dist = 16 + ((pIdx * 23 + cIdx * 17) % 62);
                const cx = 150 + Math.cos(angle) * dist;
                const cy = 150 + Math.sin(angle) * dist;
                return (
                  <ellipse
                    key={pIdx}
                    cx={cx}
                    cy={cy}
                    rx={18 + ((pIdx + cIdx) % 3) * 5}
                    ry={14 + ((pIdx + cIdx) % 2) * 5}
                    fill={cheese.color || '#FFF5D6'}
                    transform={`rotate(${(pIdx * 37) % 180} ${cx} ${cy})`}
                  />
                );
              })}
            </g>
          ))}

          {/* Fresh Vegetable & Herb Toppings */}
          {veggies.map((veg, vIdx) =>
            [0, 1, 2, 3].map((sIdx) => {
              const spot = TOPPING_SPOTS[(vIdx * 3 + sIdx * 3) % TOPPING_SPOTS.length];
              const offsetX = ((vIdx + sIdx) % 2 === 0 ? 1 : -1) * ((vIdx * 3) % 10);
              const offsetY = ((vIdx * sIdx) % 2 === 0 ? -1 : 1) * ((sIdx * 4) % 9);
              const cx = spot[0] + offsetX;
              const cy = spot[1] + offsetY;

              if (veg.id === 'veg-olive') {
                return (
                  <circle
                    key={`${veg.id}-${sIdx}`}
                    cx={cx}
                    cy={cy}
                    r="6"
                    fill="none"
                    stroke={veg.color}
                    strokeWidth="3.2"
                  />
                );
              }

              if (veg.id === 'veg-basil' || veg.id === 'veg-spinach') {
                return (
                  <ellipse
                    key={`${veg.id}-${sIdx}`}
                    cx={cx}
                    cy={cy}
                    rx="8"
                    ry="4.5"
                    fill={veg.color}
                    transform={`rotate(${vIdx * 40 + sIdx * 55} ${cx} ${cy})`}
                  />
                );
              }

              if (veg.id === 'veg-bell-pepper' || veg.id === 'veg-red-onion') {
                return (
                  <rect
                    key={`${veg.id}-${sIdx}`}
                    x={cx - 8}
                    y={cy - 2.5}
                    width="16"
                    height="5"
                    rx="2.5"
                    fill={veg.color}
                    transform={`rotate(${vIdx * 28 + sIdx * 44} ${cx} ${cy})`}
                  />
                );
              }

              return (
                <circle
                  key={`${veg.id}-${sIdx}`}
                  cx={cx}
                  cy={cy}
                  r={veg.id === 'veg-sweet-corn' ? 4 : 6.2}
                  fill={veg.color}
                  stroke="rgba(0,0,0,0.22)"
                  strokeWidth="0.8"
                />
              );
            })
          )}

          {/* Subtle glossy olive-oil highlight */}
          <ellipse cx="122" cy="112" rx="46" ry="22" fill="white" opacity="0.06" transform="rotate(-24 122 112)" />

          {/* Slice guide marks */}
          {[0, 45, 90, 135].map((deg) => (
            <line
              key={deg}
              x1={150 + Math.cos((deg * Math.PI) / 180) * 100}
              y1={150 + Math.sin((deg * Math.PI) / 180) * 100}
              x2={150 - Math.cos((deg * Math.PI) / 180) * 100}
              y2={150 - Math.sin((deg * Math.PI) / 180) * 100}
              stroke="rgba(10, 9, 8, 0.14)"
              strokeWidth="1"
            />
          ))}
        </motion.svg>
      </div>

      {/* Selected Chips Summary */}
      <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[11px]">
        {base ? (
          <span className="rounded-full border border-ember-500/35 bg-ember-500/15 px-2.5 py-1 text-ember-300">
            {base.name}
          </span>
        ) : (
          <span className="rounded-full border border-white/10 px-2.5 py-1 text-cream-500">
            Pick a base
          </span>
        )}
        {sauce && (
          <span className="rounded-full border border-tomato-500/35 bg-tomato-500/15 px-2.5 py-1 text-tomato-300">
            {sauce.name}
          </span>
        )}
        {cheeses.length > 0 && (
          <span className="rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-amber-200">
            {cheeses.length} {cheeses.length === 1 ? 'Cheese' : 'Cheeses'}
          </span>
        )}
        {veggies.length > 0 && (
          <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
            {veggies.length} {veggies.length === 1 ? 'Veggie' : 'Veggies'}
          </span>
        )}
      </div>
    </div>
  );
};

export default CustomPizzaPreview;
