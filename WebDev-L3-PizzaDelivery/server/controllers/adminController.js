import { isDbConnected } from '../config/db.js';
import Inventory from '../models/Inventory.js';
import Notification from '../models/Notification.js';
import Order from '../models/Order.js';
import User from '../models/User.js';
import {
  checkAndAlertLowStock,
  getOrCreateAlertSettings,
} from '../services/inventoryService.js';
import { emitOrderStatusUpdated } from '../services/socketService.js';
import { signAuthToken } from '../utils/tokenUtils.js';
import { isValidEmail, normalizeEmail } from '../utils/validators.js';

const VALID_ORDER_STATUSES = [
  'Order Received',
  'In Kitchen',
  'Sent to Delivery',
  'Delivered',
  'Cancelled',
];

const VALID_PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded'];

/**
 * @desc    Dedicated Admin Login (rejects regular customer accounts)
 * @route   POST /api/admin/auth/login
 * @access  Public (strictly role-checked)
 */
export const adminLogin = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        success: false,
        message: 'MongoDB is not connected. Configure MONGODB_URI in server/.env.',
      });
    }

    const { email, password } = req.body;
    if (!isValidEmail(email) || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both a valid admin email and password.',
      });
    }

    const user = await User.findOne({ email: normalizeEmail(email) }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials.',
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This portal is restricted to administrators only.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signAuthToken(user);

    return res.status(200).json({
      success: true,
      message: 'Admin session authenticated.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Admin analytics dashboard summary & chart series
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
export const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalOrders,
      totalUsers,
      paidSummary,
      pendingOrders,
      completedOrders,
      lowStockItems,
      inventoryAll,
      recentOrders,
      notifications,
    ] = await Promise.all([
      Order.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Order.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, revenue: { $sum: '$pricing.total' }, count: { $sum: 1 } } },
      ]),
      Order.countDocuments({
        orderStatus: { $in: ['Order Received', 'In Kitchen', 'Sent to Delivery'] },
      }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      Inventory.find({ $expr: { $lte: ['$stock', '$lowStockThreshold'] } })
        .sort({ stock: 1 })
        .lean(),
      Inventory.find().lean(),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
      Notification.find({ audience: 'admin' }).sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    // Build 7-day sales chart data
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const salesAgg = await Order.aggregate([
      { $match: { paymentStatus: 'paid', createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$pricing.total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const salesMap = new Map(salesAgg.map((entry) => [entry._id, entry]));
    const salesChart = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const found = salesMap.get(iso);
      salesChart.push({
        date: d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        revenue: found?.revenue || 0,
        orders: found?.orders || 0,
      });
    }

    // Inventory category overview
    const categoryTotals = { base: 0, sauce: 0, cheese: 0, vegetable: 0 };
    const categoryLow = { base: 0, sauce: 0, cheese: 0, vegetable: 0 };
    for (const item of inventoryAll) {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + 1;
      if (item.stock <= item.lowStockThreshold) {
        categoryLow[item.category] = (categoryLow[item.category] || 0) + 1;
      }
    }

    const inventoryOverview = Object.keys(categoryTotals).map((category) => ({
      category,
      label: category.charAt(0).toUpperCase() + category.slice(1) + 's',
      total: categoryTotals[category],
      lowStock: categoryLow[category],
    }));

    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalOrders,
          totalUsers,
          totalRevenue: paidSummary[0]?.revenue || 0,
          paidOrders: paidSummary[0]?.count || 0,
          pendingOrders,
          completedOrders,
          lowStockCount: lowStockItems.length,
        },
        salesChart,
        inventoryOverview,
        lowStockItems,
        recentOrders,
        notifications,
        unreadCount: notifications.filter((n) => !n.isRead).length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    List all orders with search & filtering
 * @route   GET /api/admin/orders
 * @access  Admin
 */
export const listAllOrders = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, search } = req.query;
    const filter = {};

    if (orderStatus && orderStatus !== 'All') filter.orderStatus = orderStatus;
    if (paymentStatus && paymentStatus !== 'All') filter.paymentStatus = paymentStatus;

    let orders = await Order.find(filter)
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      orders = orders.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(term) ||
          order.user?.name?.toLowerCase().includes(term) ||
          order.user?.email?.toLowerCase().includes(term) ||
          order.deliveryAddress?.phone?.toLowerCase().includes(term)
      );
    }

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status & payment status with real-time Socket.IO push
 * @route   PATCH /api/admin/orders/:id/status
 * @access  Admin
 */
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderStatus, paymentStatus, note } = req.body;
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (orderStatus) {
      if (!VALID_ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({ success: false, message: 'Invalid order status.' });
      }
      order.orderStatus = orderStatus;
      order.statusHistory.push({
        status: orderStatus,
        note: String(note || `Order moved to "${orderStatus}" by kitchen admin.`).trim(),
        updatedAt: new Date(),
      });
    }

    if (paymentStatus) {
      if (!VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({ success: false, message: 'Invalid payment status.' });
      }
      order.paymentStatus = paymentStatus;
    }

    await order.save();

    // Push live status update to customer & admin rooms immediately
    emitOrderStatusUpdated(order);

    return res.status(200).json({
      success: true,
      message: `Order ${order.orderNumber} updated to "${order.orderStatus}".`,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    List inventory items with optional category/lowStock filter
 * @route   GET /api/admin/inventory
 * @access  Admin
 */
export const listInventory = async (req, res, next) => {
  try {
    const { category, lowStockOnly, search } = req.query;
    const filter = {};

    if (category && category !== 'all') filter.category = category;
    if (lowStockOnly === 'true') {
      filter.$expr = { $lte: ['$stock', '$lowStockThreshold'] };
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { sku: regex }];
    }

    const items = await Inventory.find(filter).sort({ category: 1, name: 1 }).lean();

    res.status(200).json({
      success: true,
      count: items.length,
      data: items.map((item) => ({
        ...item,
        isLowStock: item.stock <= item.lowStockThreshold,
      })),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new inventory item
 * @route   POST /api/admin/inventory
 * @access  Admin
 */
export const createInventoryItem = async (req, res, next) => {
  try {
    const { sku, name, category, stock, unit, lowStockThreshold, unitPrice, notes } = req.body;
    if (!name || !category) {
      return res.status(400).json({ success: false, message: 'Name and category are required.' });
    }

    const generatedSku =
      String(sku || `${category}-${name}`)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const item = await Inventory.create({
      sku: generatedSku,
      name: String(name).trim(),
      category,
      stock: Math.max(0, Number(stock) || 0),
      unit: String(unit || 'portions').trim(),
      lowStockThreshold: Math.max(0, Number(lowStockThreshold) || 10),
      unitPrice: Math.max(0, Number(unitPrice) || 0),
      notes: String(notes || '').trim(),
      isAvailable: true,
      alertSent: false,
    });

    return res.status(201).json({
      success: true,
      message: `Added "${item.name}" to inventory.`,
      data: item,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Edit inventory item details & threshold
 * @route   PUT /api/admin/inventory/:id
 * @access  Admin
 */
export const updateInventoryItem = async (req, res, next) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }

    const fields = ['name', 'category', 'unit', 'notes', 'isAvailable'];
    for (const key of fields) {
      if (req.body[key] !== undefined) item[key] = req.body[key];
    }
    if (req.body.stock !== undefined) item.stock = Math.max(0, Number(req.body.stock) || 0);
    if (req.body.lowStockThreshold !== undefined) {
      item.lowStockThreshold = Math.max(0, Number(req.body.lowStockThreshold) || 0);
    }
    if (req.body.unitPrice !== undefined) item.unitPrice = Math.max(0, Number(req.body.unitPrice) || 0);

    // Reset duplicate-alert guard automatically when restocked above threshold
    if (item.stock > item.lowStockThreshold) {
      item.alertSent = false;
    }

    await item.save();

    return res.status(200).json({
      success: true,
      message: `Updated "${item.name}".`,
      data: item,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Quick manual stock adjustment (set or delta)
 * @route   PATCH /api/admin/inventory/:id/stock
 * @access  Admin
 */
export const adjustInventoryStock = async (req, res, next) => {
  try {
    const { stock, delta } = req.body;
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }

    if (delta !== undefined) {
      item.stock = Math.max(0, item.stock + Number(delta));
    } else if (stock !== undefined) {
      item.stock = Math.max(0, Number(stock));
    } else {
      return res.status(400).json({ success: false, message: 'Provide either stock or delta.' });
    }

    if (item.stock > item.lowStockThreshold) {
      item.alertSent = false;
    }

    await item.save();

    // Check low-stock email trigger if manually lowered below threshold
    if (item.stock <= item.lowStockThreshold && !item.alertSent) {
      checkAndAlertLowStock({ force: false }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: `Stock for "${item.name}" is now ${item.stock} ${item.unit}.`,
      data: item,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete inventory item safely
 * @route   DELETE /api/admin/inventory/:id
 * @access  Admin
 */
export const deleteInventoryItem = async (req, res, next) => {
  try {
    const deleted = await Inventory.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }
    return res.status(200).json({
      success: true,
      message: `Removed "${deleted.name}" from inventory.`,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get low-stock alert settings
 * @route   GET /api/admin/alerts/settings
 * @access  Admin
 */
export const getAlertSettings = async (_req, res, next) => {
  try {
    const settings = await getOrCreateAlertSettings();
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update low-stock alert settings
 * @route   PUT /api/admin/alerts/settings
 * @access  Admin
 */
export const updateAlertSettings = async (req, res, next) => {
  try {
    const settings = await getOrCreateAlertSettings();
    if (typeof req.body.enabled === 'boolean') settings.enabled = req.body.enabled;
    if (req.body.recipientEmail !== undefined) {
      const email = String(req.body.recipientEmail).trim().toLowerCase();
      if (email && !isValidEmail(email)) {
        return res.status(400).json({ success: false, message: 'Enter a valid alert email address.' });
      }
      settings.recipientEmail = email;
    }
    await settings.save();

    return res.status(200).json({
      success: true,
      message: 'Alert settings updated.',
      data: settings,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Manually run low-stock check (useful for testing cron & email alerts)
 * @route   POST /api/admin/alerts/check-now
 * @access  Admin
 */
export const triggerLowStockCheck = async (req, res, next) => {
  try {
    const result = await checkAndAlertLowStock({ force: Boolean(req.body?.force) });
    res.status(200).json({
      success: true,
      message:
        result.alertCount === 0
          ? 'All ingredients are stocked above threshold (no new alerts).'
          : result.emailDelivered
          ? `Low-stock email sent for ${result.alertCount} item(s).`
          : `Detected ${result.alertCount} low-stock item(s). Alert logged in dashboard (configure SMTP & recipient email to send real mail).`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationsRead = async (_req, res, next) => {
  try {
    await Notification.updateMany({ audience: 'admin', isRead: false }, { $set: { isRead: true } });
    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};
