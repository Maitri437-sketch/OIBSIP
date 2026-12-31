import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import env from '../config/env.js';
import User from '../models/User.js';
import { isValidEmail, normalizeEmail, validatePasswordStrength } from './validators.js';

/**
 * Secure one-time CLI script to initialize or promote the first Admin account.
 * NEVER hardcodes passwords in source code!
 *
 * Usage (PowerShell):
 *   $env:ADMIN_INIT_NAME="Kitchen Admin"
 *   $env:ADMIN_INIT_EMAIL="admin@crustandcraft.dev"
 *   $env:ADMIN_INIT_PASSWORD="YourStrongPassword123"
 *   npm run init-admin
 */
const runInitAdmin = async () => {
  const name = (process.env.ADMIN_INIT_NAME || 'Crust & Craft Admin').trim();
  const email = normalizeEmail(process.env.ADMIN_INIT_EMAIL || '');
  const password = String(process.env.ADMIN_INIT_PASSWORD || '');

  if (!env.mongoUri) {
    console.error('[InitAdmin] MONGODB_URI is missing in server/.env');
    process.exit(1);
  }
  if (!isValidEmail(email)) {
    console.error('[InitAdmin] Set a valid ADMIN_INIT_EMAIL environment variable.');
    process.exit(1);
  }
  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    console.error(`[InitAdmin] ADMIN_INIT_PASSWORD invalid: ${passwordError}`);
    process.exit(1);
  }

  const connected = await connectDB();
  if (!connected) process.exit(1);

  try {
    const existing = await User.findOne({ email }).select('+password');
    if (existing) {
      existing.role = 'admin';
      existing.isEmailVerified = true;
      existing.password = password;
      existing.name = name;
      await existing.save();
      console.log(`[InitAdmin] Existing account promoted to admin: ${email}`);
    } else {
      await User.create({
        name,
        email,
        password,
        role: 'admin',
        isEmailVerified: true,
      });
      console.log(`[InitAdmin] First admin account created securely: ${email}`);
    }
  } catch (error) {
    console.error(`[InitAdmin] Failed: ${error.message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runInitAdmin();
