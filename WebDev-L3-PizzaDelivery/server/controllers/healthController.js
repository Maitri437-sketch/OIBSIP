import { getDbStatus } from '../config/db.js';
import env, { isRazorpayConfigured, isSmtpConfigured } from '../config/env.js';

/**
 * @desc    API health check endpoint
 * @route   GET /api/health
 * @access  Public
 */
export const getHealth = (req, res) => {
  const db = getDbStatus();

  res.status(200).json({
    success: true,
    service: 'Crust & Craft API',
    phase: 'Day 4 - Admin Console, Inventory & Real-Time Updates',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: db,
    services: {
      jwtConfigured: Boolean(env.jwtSecret),
      smtpConfigured: isSmtpConfigured(),
      razorpayConfigured: isRazorpayConfigured(),
      socketIO: true,
      inventoryCron: true,
    },
  });
};
