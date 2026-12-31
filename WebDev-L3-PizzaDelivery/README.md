# Crust & Craft – 3D Pizza Experience

> **Oasis Infobyte Web Development Internship — Level 3**  
> Full-Stack MERN Pizza Delivery, Customization, Payment & Inventory Management Platform.

> **Current Status:** **Day 4 Completed** (Separate Admin Login & RBAC, Analytics Dashboard with Recharts, Inventory CRUD, Atomic Stock Deduction, `node-cron` + Nodemailer Low-Stock Alerts & Socket.IO Real-Time Order Updates).

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber, Drei, Lucide React, Axios, React Router
- **Backend:** Node.js, Express.js, Mongoose (MongoDB Atlas), Helmet, CORS, Express Rate Limit, Morgan
- **Planned (Days 2–4):** JWT, bcrypt, Nodemailer, Razorpay Test Mode, `node-cron`, Socket.IO

---

## Day 1 Features Implemented

- Modular MERN folder layout under `OIBSIP/WebDev-L3-PizzaDelivery/`
- Deep-charcoal / warm-orange / tomato-red / cream-white luxury design system with glassmorphism
- Interactive **3D Wood-Fired Pizza** hero built with Three.js / React Three Fiber (procedural crust blistering, melted mozzarella, pepperoni cups, basil leaves, olives, mushrooms, orbiting embers)
- Automatic **WebGL detection + ErrorBoundary + Studio CSS-3D Tilt Fallback** (with a Live 3D / Studio View toggle)
- 6 custom studio-lit artisan pizza images bundled locally in `client/src/assets/pizzas/`
- Responsive pages:
  - `/` — Landing Page (Hero, Featured Pizzas, Custom Builder Teaser, Craft Story)
  - `/menu` — Full Menu with live API search, category filters, Veg-only toggle & sorting
  - `/craft-studio` — Day 2 Custom Pizza Builder preview
  - `/about` — Live `/api/health` diagnostics panel & 5-day build roadmap
- Slide-over **Quick-View Modal** and **Cart Preview Drawer** (subtotal, 5% GST, free delivery progress)
- Express REST API with `/api/health` and `/api/pizzas` (plus `/api/pizzas/:identifier`)
- Mongoose `Pizza` schema + idempotent `npm run seed` script
- Honest data-source transparency: when MongoDB is not configured yet, `/api/health` reports `not_configured` and `/api/pizzas` labels its response as `seed-preview`

---

## Quick Start (Local Development)

### 1. Backend Setup

```bash
cd server
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Backend runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Optional: Connect MongoDB Atlas & Seed

1. Create a free MongoDB Atlas cluster and copy your connection string.
2. Add `MONGODB_URI=<your_connection_string>` inside `server/.env`.
3. Run:

```bash
cd server
npm run seed
```

### 3. Frontend Setup

```bash
cd client
cp .env.example .env    # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## Five-Day Commit Plan

- **Day 1:** `Day 1: Initialize Crust & Craft MERN application and premium UI` *(done)*
- **Day 2:** `Day 2: Implement secure authentication and pizza customization` *(done)*
- **Day 3:** `Day 3: Integrate Razorpay test payments and order tracking` *(current)*
- **Day 4:** `Day 4: Build admin dashboard and automated inventory management`
- **Day 5:** `Day 5: Complete testing, responsive polish and project documentation`

---

## Security Notes

- Never commit `.env` files, database URIs, JWT secrets, Razorpay keys, or email passwords.
- `.gitignore` excludes all `.env` files, `node_modules`, build artifacts, and logs.
