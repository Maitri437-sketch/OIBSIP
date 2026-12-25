import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter to prevent abuse.
 * Tighter auth & payment limiters will be added in Days 2 and 3.
 */
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again after 15 minutes.',
  },
});
