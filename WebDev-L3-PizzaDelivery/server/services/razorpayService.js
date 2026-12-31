import crypto from 'crypto';
import Razorpay from 'razorpay';
import env, { isRazorpayConfigured } from '../config/env.js';

let cachedClient = null;

export const getRazorpayClient = () => {
  if (!isRazorpayConfigured()) {
    const err = new Error(
      'Razorpay Test Mode credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in server/.env.'
    );
    err.statusCode = 503;
    throw err;
  }

  if (!cachedClient) {
    cachedClient = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }

  return cachedClient;
};

export const createRazorpayOrder = async ({ amountPaise, receipt, notes = {} }) => {
  const client = getRazorpayClient();
  return client.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes,
  });
};

/**
 * Verifies Razorpay HMAC-SHA256 payment signature securely on the backend
 * using constant-time comparison to prevent timing attacks.
 */
export const verifyRazorpaySignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  if (!isRazorpayConfigured()) return false;
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) return false;

  const expectedSignature = crypto
    .createHmac('sha256', env.razorpayKeySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const receivedBuffer = Buffer.from(String(razorpaySignature), 'utf8');

  if (expectedBuffer.length !== receivedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuffer, receivedBuffer);
};
