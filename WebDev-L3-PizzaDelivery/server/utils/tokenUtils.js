import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const signAuthToken = (user) => {
  if (!env.jwtSecret) {
    const err = new Error('JWT_SECRET is not configured in server/.env');
    err.statusCode = 503;
    throw err;
  }

  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      email: user.email,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
};

export const verifyAuthToken = (token) => {
  if (!env.jwtSecret) {
    const err = new Error('JWT_SECRET is not configured in server/.env');
    err.statusCode = 503;
    throw err;
  }
  return jwt.verify(token, env.jwtSecret);
};

/**
 * Generates a cryptographically strong raw token (sent via email)
 * and its SHA-256 hash (stored safely in MongoDB).
 */
export const generateSecureEmailToken = () => {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
};

export const hashToken = (rawToken) =>
  crypto.createHash('sha256').update(String(rawToken)).digest('hex');
