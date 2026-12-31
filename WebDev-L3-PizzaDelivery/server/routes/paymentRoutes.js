import { Router } from 'express';
import {
  createPaymentOrder,
  getPaymentConfig,
  markPaymentFailed,
  verifyPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { paymentLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.get('/config', getPaymentConfig);

router.post('/create-order', protect, paymentLimiter, createPaymentOrder);
router.post('/verify', protect, paymentLimiter, verifyPayment);
router.post('/mark-failed', protect, paymentLimiter, markPaymentFailed);

export default router;
