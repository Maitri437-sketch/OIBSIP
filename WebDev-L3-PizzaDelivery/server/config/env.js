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
};

export default env;
