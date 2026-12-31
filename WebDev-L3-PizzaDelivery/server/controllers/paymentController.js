import crypto from 'crypto';
import env, { isRazorpayConfigured } from '../config/env.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Payment from '../models/Payment.js';
import Pizza from '../models/Pizza.js';
import {
  createRazorpayOrder,
  verifyRazorpaySignature,
} from '../services/razorpayService.js';
import {
  checkStockAvailability,
  deductStockForPaidOrder,
} from '../services/inventoryService.js';
import { emitNewPaidOrder } from '../services/socketService.js';
import Notification from '../models/Notification.js';
import { resolveCustomPizzaSelection } from '../utils/customizationOptions.js';
import { seedPizzas } from '../utils/seedData.js';

const generateOrderNumber = () => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `CC-${datePart}-${randomPart}`;
};

const validateDeliveryAddress = (addr = {}) => {
  const fullName = String(addr.fullName || '').trim();
  const phone = String(addr.phone || '').trim();
  const street = String(addr.street || '').trim();
  const city = String(addr.city || '').trim();
  const state = String(addr.state || '').trim();
  const pincode = String(addr.pincode || '').trim();
  const notes = String(addr.notes || '').trim().slice(0, 250);

  if (fullName.length < 2) return { error: 'Please enter the recipient full name.' };
  if (!/^[+]?[\d\s-]{8,15}$/.test(phone)) return { error: 'Please enter a valid contact phone number.' };
  if (street.length < 5) return { error: 'Please enter a complete street address.' };
  if (city.length < 2) return { error: 'Please enter your city.' };
  if (state.length < 2) return { error: 'Please enter your state.' };
  if (!/^\d{6}$/.test(pincode)) return { error: 'Please enter a valid 6-digit PIN code.' };

  return {
    data: { fullName, phone, street, city, state, pincode, notes },
  };
};

const lookupCatalogPizza = async (slug) => {
  const dbMatch = await Pizza.findOne({ slug: String(slug || '').toLowerCase() }).lean();
  if (dbMatch) return dbMatch;
  return seedPizzas.find((p) => p.slug === String(slug || '').toLowerCase()) || null;
};

/**
 * @desc    Return public Razorpay Test Mode configuration status (never exposes secret)
 * @route   GET /api/payments/config
 * @access  Public
 */
export const getPaymentConfig = (_req, res) => {
  const configured = isRazorpayConfigured();
  res.status(200).json({
    success: true,
    configured,
    mode: configured && env.razorpayKeyId.startsWith('rzp_live_') ? 'live' : 'test',
    keyId: configured ? env.razorpayKeyId : null,
  });
};

/**
 * @desc    Validate server cart, create pending Order + Razorpay order
 * @route   POST /api/payments/create-order
 * @access  Private
 */
export const createPaymentOrder = async (req, res, next) => {
  try {
    if (!isRazorpayConfigured()) {
      return res.status(503).json({
        success: false,
        message:
          'Razorpay Test Mode keys are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env.',
      });
    }

    const addressCheck = validateDeliveryAddress(req.body?.deliveryAddress);
    if (addressCheck.error) {
      return res.status(400).json({ success: false, message: addressCheck.error });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your cart is empty. Add at least one pizza before checking out.',
      });
    }

    // Recompute every item price strictly on the server (never trust client totals!)
    const orderItems = [];
    for (const item of cart.items) {
      const qty = Math.min(25, Math.max(1, Number(item.quantity) || 1));

      if (item.itemType === 'custom' && item.customization) {
        const resolved = resolveCustomPizzaSelection({
          baseId: item.customization.base?.id,
          sauceId: item.customization.sauce?.id,
          cheeseIds: (item.customization.cheeses || []).map((c) => c.id),
          veggieIds: (item.customization.veggies || []).map((v) => v.id),
        });
        if (!resolved.valid) {
          return res.status(400).json({
            success: false,
            message: `Invalid custom pizza in cart: ${item.name}`,
          });
        }
        orderItems.push({
          itemType: 'custom',
          slug: '',
          name: item.name,
          size: item.size || '12" Custom Hand-Crafted',
          imageKey: item.imageKey || 'margherita',
          imageUrl: '',
          isVeg: true,
          unitPrice: resolved.unitPrice,
          quantity: qty,
          lineTotal: resolved.unitPrice * qty,
          customization: {
            base: resolved.base,
            sauce: resolved.sauce,
            cheeses: resolved.cheeses,
            veggies: resolved.veggies,
          },
        });
      } else {
        const catalogPizza = await lookupCatalogPizza(item.slug);
        if (!catalogPizza) {
          return res.status(400).json({
            success: false,
            message: `One of your items (${item.name}) is no longer available.`,
          });
        }
        orderItems.push({
          itemType: 'standard',
          slug: catalogPizza.slug,
          name: catalogPizza.name,
          size: catalogPizza.size || item.size,
          imageKey: catalogPizza.imageKey || 'margherita',
          imageUrl: catalogPizza.imageUrl || '',
          isVeg: Boolean(catalogPizza.isVeg),
          unitPrice: catalogPizza.price,
          quantity: qty,
          lineTotal: catalogPizza.price * qty,
        });
      }
    }

    // Prevent orders when required kitchen stock is insufficient
    const stockCheck = await checkStockAvailability(orderItems);
    if (!stockCheck.ok) {
      const shortageMsg = stockCheck.shortages
        .map((s) => `${s.name} (need ${s.needed}, only ${s.available} left)`)
        .join(', ');
      return res.status(409).json({
        success: false,
        message: `Insufficient kitchen stock: ${shortageMsg}. Please adjust your order.`,
        shortages: stockCheck.shortages,
      });
    }

    const subtotal = orderItems.reduce((sum, entry) => sum + entry.lineTotal, 0);
    const deliveryFee = subtotal >= 699 ? 0 : 49;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + deliveryFee + tax;
    const amountPaise = Math.round(total * 100);

    const orderNumber = generateOrderNumber();

    const rzpOrder = await createRazorpayOrder({
      amountPaise,
      receipt: orderNumber,
      notes: {
        orderNumber,
        userId: String(req.user._id),
      },
    });

    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      items: orderItems,
      deliveryAddress: addressCheck.data,
      pricing: { subtotal, tax, deliveryFee, total },
      paymentStatus: 'pending',
      orderStatus: 'pending_payment',
      statusHistory: [
        {
          status: 'pending_payment',
          note: 'Awaiting verified Razorpay payment confirmation.',
          updatedAt: new Date(),
        },
      ],
      razorpayOrderId: rzpOrder.id,
    });

    await Payment.create({
      order: order._id,
      user: req.user._id,
      provider: 'razorpay',
      razorpayOrderId: rzpOrder.id,
      amount: total,
      amountPaise,
      currency: 'INR',
      status: 'created',
    });

    return res.status(201).json({
      success: true,
      data: {
        orderId: order._id,
        orderNumber: order.orderNumber,
        razorpayOrderId: rzpOrder.id,
        amountPaise,
        currency: 'INR',
        keyId: env.razorpayKeyId,
        pricing: order.pricing,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Verify Razorpay HMAC-SHA256 payment signature on the backend (idempotent)
 * @route   POST /api/payments/verify
 * @access  Private
 */
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Incomplete payment verification payload.',
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found for this payment reference.',
      });
    }

    // Idempotency guard: if already verified & paid, return success safely without duplicating work
    if (order.paymentStatus === 'paid') {
      return res.status(200).json({
        success: true,
        alreadyVerified: true,
        message: 'Payment already verified.',
        data: order,
      });
    }

    const isAuthentic = verifyRazorpaySignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    const payment = await Payment.findOne({ razorpayOrderId: razorpay_order_id });

    if (!isAuthentic) {
      order.paymentStatus = 'failed';
      order.statusHistory.push({
        status: 'pending_payment',
        note: 'Payment signature verification failed on server.',
        updatedAt: new Date(),
      });
      await order.save();

      if (payment) {
        payment.status = 'failed';
        payment.failureReason = 'Invalid HMAC-SHA256 signature';
        payment.razorpayPaymentId = razorpay_payment_id;
        await payment.save();
      }

      return res.status(400).json({
        success: false,
        message: 'Payment verification failed. Order was NOT confirmed.',
      });
    }

    // Signature verified! Confirm order & capture payment record
    const now = new Date();
    order.paymentStatus = 'paid';
    order.orderStatus = 'Order Received';
    order.razorpayPaymentId = razorpay_payment_id;
    order.confirmedAt = now;
    order.statusHistory.push({
      status: 'Order Received',
      note: 'Payment verified securely via Razorpay Test Mode.',
      updatedAt: now,
    });
    await order.save();

    if (payment) {
      payment.status = 'captured';
      payment.razorpayPaymentId = razorpay_payment_id;
      payment.razorpaySignature = razorpay_signature;
      payment.verifiedAt = now;
      await payment.save();
    }

    // Clear user's cart after verified payment confirmation
    await Cart.findOneAndUpdate({ user: req.user._id }, { $set: { items: [] } });

    // Atomically & idempotently reduce kitchen inventory stock after paid order
    const stockResult = await deductStockForPaidOrder(order._id);

    // Notify admins in real time
    await Notification.create({
      type: 'order_received',
      audience: 'admin',
      title: `New Paid Order ${order.orderNumber}`,
      message: `${req.user.name} placed a verified order worth ₹${order.pricing.total}.`,
      meta: { orderId: String(order._id), orderNumber: order.orderNumber },
    });
    emitNewPaidOrder(order);

    const freshOrder = await Order.findById(order._id);

    return res.status(200).json({
      success: true,
      message: 'Payment verified and order confirmed!',
      stockUpdated: stockResult.deducted,
      data: freshOrder || order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Record cancelled or failed payment attempt cleanly
 * @route   POST /api/payments/mark-failed
 * @access  Private
 */
export const markPaymentFailed = async (req, res, next) => {
  try {
    const { razorpayOrderId, reason = 'Checkout dismissed or payment declined.' } = req.body;
    if (!razorpayOrderId) {
      return res.status(400).json({ success: false, message: 'razorpayOrderId is required.' });
    }

    const order = await Order.findOne({ razorpayOrderId, user: req.user._id });
    if (!order || order.paymentStatus === 'paid') {
      return res.status(200).json({ success: true });
    }

    order.paymentStatus = 'failed';
    order.statusHistory.push({
      status: 'pending_payment',
      note: String(reason).slice(0, 180),
      updatedAt: new Date(),
    });
    await order.save();

    await Payment.findOneAndUpdate(
      { razorpayOrderId, status: { $ne: 'captured' } },
      { $set: { status: 'failed', failureReason: String(reason).slice(0, 180) } }
    );

    return res.status(200).json({
      success: true,
      message: 'Payment status updated to failed.',
    });
  } catch (error) {
    return next(error);
  }
};
