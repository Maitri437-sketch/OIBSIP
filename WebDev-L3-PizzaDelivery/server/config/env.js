import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized environment configuration so every module reads validated
 * settings from one place instead of scattering process.env lookups.
 */
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongoUri: (process.env.MONGODB_URI || '').trim(),
  isProduction: process.env.NODE_ENV === 'production',

  // Day 2: JWT Authentication
  jwtSecret: (process.env.JWT_SECRET || '').trim(),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  // Day 2: Nodemailer SMTP Configuration
  smtpHost: (process.env.SMTP_HOST || '').trim(),
  smtpPort: Number(process.env.SMTP_PORT) || 587,
  smtpUser: (process.env.SMTP_USER || '').trim(),
  smtpPass: (process.env.SMTP_PASS || '').trim(),
  emailFrom: process.env.EMAIL_FROM || 'Crust & Craft <noreply@crustandcraft.dev>',

  // Day 3: Razorpay Test Mode Configuration
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),

  // Day 4: Admin & Automated Inventory Alerts
  adminEmail: (process.env.ADMIN_EMAIL || '').trim(),
  lowStockCron: (process.env.LOW_STOCK_CRON || '0 */6 * * *').trim(),
};

export const isSmtpConfigured = () =>
  Boolean(env.smtpHost && env.smtpUser && env.smtpPass);

export const isRazorpayConfigured = () =>
  Boolean(env.razorpayKeyId && env.razorpayKeySecret);

export const getPrimaryClientUrl = () =>
  env.clientUrl.split(',')[0].trim().replace(/\/+$/, '');

export default env;
