import { isDbConnected } from '../config/db.js';
import User from '../models/User.js';
import { verifyAuthToken } from '../utils/tokenUtils.js';

/**
 * Protects private routes by verifying the Bearer JWT token
 * and attaching the safe MongoDB user record to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const tokenMatch = authHeader.match(/^Bearer\s+(\S+)/i);
    const token = tokenMatch ? tokenMatch[1] : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.',
      });
    }

    const decoded = verifyAuthToken(token);

    if (!decoded.sub || !/^[a-f\d]{24}$/i.test(decoded.sub)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    if (!isDbConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database is currently unavailable. Please configure MONGODB_URI in server/.env.',
      });
    }

    const user = await User.findById(decoded.sub).select(
      '_id name email role isEmailVerified phone defaultAddress'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Account associated with this session no longer exists.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please log in again.',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }
    return next(error);
  }
};

/**
 * Role-based authorization middleware (used for Admin routes starting Day 4).
 */
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to access this resource.',
    });
  }
  return next();
};
