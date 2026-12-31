import env from '../config/env.js';
import Inventory from '../models/Inventory.js';
import Notification from '../models/Notification.js';
import NotificationSetting from '../models/NotificationSetting.js';
import Order from '../models/Order.js';
import { sendLowStockAlertEmail } from './emailService.js';
import { emitLowStockAlert } from './socketService.js';

/**
 * Standard catalog pizza recipes mapped to authoritative inventory SKUs
 * so ordering signature pizzas also reduces real kitchen stock.
 */
const STANDARD_PIZZA_RECIPES = {
  'margherita-classica': ['base-sourdough', 'sauce-san-marzano', 'cheese-mozzarella', 'veg-basil'],
  'truffle-funghi-royale': ['base-sourdough', 'sauce-truffle-cream', 'cheese-mozzarella', 'cheese-parmesan', 'veg-mushroom'],
  'inferno-diavola': ['base-hand-tossed', 'sauce-arrabbiata', 'cheese-mozzarella', 'veg-jalapeno'],
  'smoky-ember-bbq': ['base-multigrain', 'sauce-smoky-bbq', 'cheese-smoked-gouda', 'veg-bell-pepper', 'veg-red-onion'],
  'verde-artisan-pesto': ['base-thin-crispy', 'sauce-basil-pesto', 'cheese-burrata', 'veg-cherry-tomato', 'veg-artichoke', 'veg-olive'],
  'quattro-formaggi-gold': ['base-cheese-burst', 'sauce-garlic-white', 'cheese-mozzarella', 'cheese-fontina', 'cheese-parmesan'],
};

/**
 * Aggregates required ingredient counts per SKU across standard & custom items.
 */
export const extractRequiredIngredients = (orderItems = []) => {
  const counts = new Map();
  const addSku = (sku, qty) => {
    if (!sku) return;
    counts.set(sku, (counts.get(sku) || 0) + qty);
  };

  for (const item of orderItems) {
    const qty = Math.max(1, Number(item.quantity) || 1);
    if (item.itemType === 'custom' && item.customization) {
      addSku(item.customization.base?.id, qty);
      addSku(item.customization.sauce?.id, qty);
      for (const cheese of item.customization.cheeses || []) addSku(cheese.id, qty);
      for (const veg of item.customization.veggies || []) addSku(veg.id, qty);
    } else if (item.slug && STANDARD_PIZZA_RECIPES[item.slug]) {
      for (const sku of STANDARD_PIZZA_RECIPES[item.slug]) addSku(sku, qty);
    }
  }

  return counts;
};

/**
 * Validates that every required SKU has enough stock BEFORE creating a Razorpay order.
 * If inventory hasn't been seeded yet (0 records), skips check gracefully while warning.
 */
export const checkStockAvailability = async (orderItems = []) => {
  const totalDocs = await Inventory.countDocuments();
  if (totalDocs === 0) {
    return { ok: true, skipped: true, shortages: [] };
  }

  const required = extractRequiredIngredients(orderItems);
  const skus = [...required.keys()];
  if (skus.length === 0) {
    return { ok: true, shortages: [] };
  }

  const docs = await Inventory.find({ sku: { $in: skus } }).lean();
  const docMap = new Map(docs.map((d) => [d.sku, d]));
  const shortages = [];

  for (const [sku, needed] of required.entries()) {
    const item = docMap.get(sku);
    if (!item) continue;
    if (!item.isAvailable || item.stock < needed) {
      shortages.push({
        sku,
        name: item.name,
        needed,
        available: item.stock,
      });
    }
  }

  return {
    ok: shortages.length === 0,
    shortages,
  };
};

/**
 * Idempotent atomic stock deduction after a verified paid order.
 * Uses conditional MongoDB updates + compensating rollback so:
 *  - Duplicate /verify calls NEVER double-deduct stock.
 *  - Works cleanly on both replica sets and standalone MongoDB.
 */
export const deductStockForPaidOrder = async (orderId) => {
  // Atomic lock: only ONE caller can flip stockDeducted from false -> true
  const claimedOrder = await Order.findOneAndUpdate(
    { _id: orderId, paymentStatus: 'paid', stockDeducted: false },
    { $set: { stockDeducted: true } },
    { new: true }
  );

  if (!claimedOrder) {
    return { deducted: false, reason: 'already_deducted_or_unpaid' };
  }

  const required = extractRequiredIngredients(claimedOrder.items);
  const decremented = [];

  try {
    for (const [sku, qty] of required.entries()) {
      const exists = await Inventory.exists({ sku });
      if (!exists) continue;

      const updated = await Inventory.findOneAndUpdate(
        { sku, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );

      if (!updated) {
        // Compensate all previous decrements if any ingredient ran out mid-flight
        for (const prev of decremented) {
          await Inventory.updateOne({ sku: prev.sku }, { $inc: { stock: prev.qty } });
        }
        await Order.updateOne({ _id: orderId }, { $set: { stockDeducted: false } });
        return { deducted: false, reason: 'insufficient_stock', failedSku: sku };
      }

      decremented.push({ sku, qty });
    }

    // Trigger duplicate-safe low-stock evaluation in background
    checkAndAlertLowStock({ force: false }).catch((err) => {
      console.error(`[Inventory Alert] Post-order check failed: ${err.message}`);
    });

    return { deducted: true, itemsUpdated: decremented.length };
  } catch (error) {
    for (const prev of decremented) {
      await Inventory.updateOne({ sku: prev.sku }, { $inc: { stock: prev.qty } });
    }
    await Order.updateOne({ _id: orderId }, { $set: { stockDeducted: false } });
    throw error;
  }
};

export const getOrCreateAlertSettings = async () => {
  let settings = await NotificationSetting.findOne({ key: 'inventory_alerts' });
  if (!settings) {
    settings = await NotificationSetting.create({
      key: 'inventory_alerts',
      enabled: true,
      recipientEmail: env.adminEmail || '',
      cronExpression: env.lowStockCron,
    });
  }
  return settings;
};

/**
 * Checks all inventory items against their lowStockThreshold.
 * - Resets alertSent = false for restocked items (stock > threshold).
 * - Sends ONE consolidated email for newly low-stock items (alertSent === false).
 * - Persists an admin Notification & emits real-time Socket.IO event.
 */
export const checkAndAlertLowStock = async ({ force = false } = {}) => {
  const settings = await getOrCreateAlertSettings();
  const now = new Date();

  // Reset alert flag for any item that has been restocked above its threshold
  await Inventory.updateMany(
    {
      alertSent: true,
      $expr: { $gt: ['$stock', '$lowStockThreshold'] },
    },
    { $set: { alertSent: false } }
  );

  // Find low-stock items needing alert
  const query = {
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
  };
  if (!force) {
    query.alertSent = false;
  }

  const lowItems = await Inventory.find(query).sort({ category: 1, stock: 1 });
  settings.lastCheckedAt = now;

  if (lowItems.length === 0) {
    await settings.save();
    return { checked: true, alertCount: 0, emailDelivered: false };
  }

  // Always emit real-time dashboard alert & record Notification
  emitLowStockAlert(lowItems);

  const summaryText = lowItems
    .map((i) => `${i.name} (${i.stock}/${i.lowStockThreshold} ${i.unit})`)
    .join(', ');

  await Notification.create({
    type: 'low_stock',
    audience: 'admin',
    title: `${lowItems.length} ingredient(s) below threshold`,
    message: summaryText,
    meta: { skus: lowItems.map((i) => i.sku) },
  });

  let emailResult = { delivered: false, previewMode: false };
  const recipient = (settings.recipientEmail || env.adminEmail || '').trim();

  if (settings.enabled && recipient) {
    emailResult = await sendLowStockAlertEmail({ to: recipient, items: lowItems });
    settings.lastAlertSentAt = now;
    settings.lastAlertSummary = `${lowItems.length} item(s) alerted to ${recipient}`;
  } else {
    settings.lastAlertSummary = recipient
      ? 'Alerts disabled in settings.'
      : 'Set ADMIN_EMAIL in settings or server/.env to deliver email alerts.';
  }

  await Inventory.updateMany(
    { _id: { $in: lowItems.map((i) => i._id) } },
    { $set: { alertSent: true, lastAlertAt: now } }
  );
  await settings.save();

  return {
    checked: true,
    alertCount: lowItems.length,
    emailDelivered: emailResult.delivered,
    previewMode: emailResult.previewMode,
    recipientConfigured: Boolean(recipient),
    items: lowItems.map((i) => ({ name: i.name, stock: i.stock, threshold: i.lowStockThreshold })),
  };
};
