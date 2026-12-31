import crypto from 'crypto';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';

/**
 * @desc    Get authenticated user's order history (newest first)
 * @route   GET /api/orders/my
 * @access  Private
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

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
 * @desc    Get single order belonging to authenticated user (live polling endpoint)
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.',
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Add items from a previous order back into the user's cart
 * @route   POST /api/orders/:id/reorder
 * @access  Private
 */
export const reorderPreviousOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    for (const item of order.items) {
      if (item.itemType === 'custom' && item.customization) {
        cart.items.push({
          itemType: 'custom',
          key: `custom-${crypto.randomBytes(6).toString('hex')}`,
          name: item.name,
          size: item.size,
          imageKey: item.imageKey || 'margherita',
          isVeg: true,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          customization: item.customization,
        });
      } else if (item.slug) {
        const existing = cart.items.find((entry) => entry.key === item.slug);
        if (existing) {
          existing.quantity = Math.min(25, existing.quantity + item.quantity);
        } else {
          cart.items.push({
            itemType: 'standard',
            slug: item.slug,
            key: item.slug,
            name: item.name,
            size: item.size,
            imageKey: item.imageKey || 'margherita',
            imageUrl: item.imageUrl || '',
            isVeg: Boolean(item.isVeg),
            unitPrice: item.unitPrice,
            quantity: item.quantity,
          });
        }
      }
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: `Added items from order ${order.orderNumber} back to your box!`,
    });
  } catch (error) {
    return next(error);
  }
};
