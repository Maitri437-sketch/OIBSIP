import crypto from 'crypto';
import Cart from '../models/Cart.js';
import Pizza from '../models/Pizza.js';
import { resolveCustomPizzaSelection } from '../utils/customizationOptions.js';
import { seedPizzas } from '../utils/seedData.js';

const computeCartSummary = (items = []) => {
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 699 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax;
  return { count, subtotal, deliveryFee, tax, total };
};

const formatCartResponse = (cart) => {
  const rawItems = cart?.items || [];
  const items = rawItems.map((item) => ({
    key: item.key,
    itemType: item.itemType,
    pizzaId: item.pizzaId,
    slug: item.slug,
    name: item.name,
    size: item.size,
    imageKey: item.imageKey,
    imageUrl: item.imageUrl,
    isVeg: item.isVeg,
    price: item.unitPrice,
    quantity: item.quantity,
    customization: item.customization || null,
  }));

  return {
    items,
    summary: computeCartSummary(rawItems),
  };
};

const findCatalogPizza = async (slug) => {
  const normalizedSlug = String(slug || '').trim().toLowerCase();
  const dbMatch = await Pizza.findOne({ slug: normalizedSlug }).lean();
  if (dbMatch) return dbMatch;
  const seedMatch = seedPizzas.find((p) => p.slug === normalizedSlug);
  return seedMatch ? { ...seedMatch, _id: `seed-${seedMatch.slug}` } : null;
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }
  return cart;
};

/**
 * @desc    Get authenticated user's persisted MongoDB cart
 * @route   GET /api/cart
 * @access  Private
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    return res.status(200).json({
      success: true,
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Add standard or custom pizza to cart (server computes unitPrice!)
 * @route   POST /api/cart/items
 * @access  Private
 */
export const addCartItem = async (req, res, next) => {
  try {
    const { itemType = 'standard', slug, quantity = 1, customization, label } = req.body;
    const qty = Math.min(25, Math.max(1, Number(quantity) || 1));
    const cart = await getOrCreateCart(req.user._id);

    if (itemType === 'custom') {
      const resolved = resolveCustomPizzaSelection({
        baseId: customization?.baseId,
        sauceId: customization?.sauceId,
        cheeseIds: customization?.cheeseIds,
        veggieIds: customization?.veggieIds,
      });

      if (!resolved.valid) {
        return res.status(400).json({ success: false, message: resolved.message });
      }

      const key = `custom-${crypto.randomBytes(6).toString('hex')}`;
      cart.items.push({
        itemType: 'custom',
        key,
        name: String(label || `Custom ${resolved.base.name}`).trim().slice(0, 60),
        size: '12" Custom Hand-Crafted',
        imageKey: 'margherita',
        isVeg: true,
        unitPrice: resolved.unitPrice,
        quantity: qty,
        customization: {
          base: resolved.base,
          sauce: resolved.sauce,
          cheeses: resolved.cheeses,
          veggies: resolved.veggies,
        },
      });
    } else {
      const pizza = await findCatalogPizza(slug);
      if (!pizza) {
        return res.status(404).json({ success: false, message: 'Selected pizza was not found.' });
      }

      const key = pizza.slug;
      const existing = cart.items.find((item) => item.key === key);
      if (existing) {
        existing.quantity = Math.min(25, existing.quantity + qty);
        existing.unitPrice = pizza.price;
      } else {
        cart.items.push({
          itemType: 'standard',
          pizzaId: String(pizza._id || ''),
          slug: pizza.slug,
          key,
          name: pizza.name,
          size: pizza.size || '12" Artisan Hand-Stretched',
          imageKey: pizza.imageKey || 'margherita',
          imageUrl: pizza.imageUrl || '',
          isVeg: Boolean(pizza.isVeg),
          unitPrice: pizza.price,
          quantity: qty,
        });
      }
    }

    await cart.save();
    return res.status(200).json({
      success: true,
      message: 'Added to your box.',
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update quantity of a cart item (removes if quantity <= 0)
 * @route   PATCH /api/cart/items/:itemKey
 * @access  Private
 */
export const updateCartItemQuantity = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const { itemKey } = req.params;
    const { quantity } = req.body;

    const index = cart.items.findIndex((item) => item.key === itemKey);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Item not found in cart.' });
    }

    const nextQty = Number(quantity);
    if (!Number.isFinite(nextQty) || nextQty <= 0) {
      cart.items.splice(index, 1);
    } else {
      cart.items[index].quantity = Math.min(25, Math.floor(nextQty));
    }

    await cart.save();
    return res.status(200).json({
      success: true,
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Edit a custom pizza already inside the cart
 * @route   PUT /api/cart/items/:itemKey/custom
 * @access  Private
 */
export const updateCartCustomItem = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const { itemKey } = req.params;
    const { customization, label, quantity } = req.body;

    const item = cart.items.find((entry) => entry.key === itemKey && entry.itemType === 'custom');
    if (!item) {
      return res.status(404).json({ success: false, message: 'Custom pizza item not found in cart.' });
    }

    const resolved = resolveCustomPizzaSelection({
      baseId: customization?.baseId,
      sauceId: customization?.sauceId,
      cheeseIds: customization?.cheeseIds,
      veggieIds: customization?.veggieIds,
    });

    if (!resolved.valid) {
      return res.status(400).json({ success: false, message: resolved.message });
    }

    item.name = String(label || `Custom ${resolved.base.name}`).trim().slice(0, 60);
    item.unitPrice = resolved.unitPrice;
    item.customization = {
      base: resolved.base,
      sauce: resolved.sauce,
      cheeses: resolved.cheeses,
      veggies: resolved.veggies,
    };
    if (quantity !== undefined) {
      item.quantity = Math.min(25, Math.max(1, Math.floor(Number(quantity) || 1)));
    }

    await cart.save();
    return res.status(200).json({
      success: true,
      message: 'Custom pizza updated in your box.',
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Remove single item from cart
 * @route   DELETE /api/cart/items/:itemKey
 * @access  Private
 */
export const removeCartItem = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = cart.items.filter((item) => item.key !== req.params.itemKey);
    await cart.save();
    return res.status(200).json({
      success: true,
      message: 'Item removed from cart.',
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Clear entire cart
 * @route   DELETE /api/cart
 * @access  Private
 */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();
    return res.status(200).json({
      success: true,
      message: 'Cart cleared.',
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Merge guest localStorage cart items into MongoDB cart on login
 * @route   POST /api/cart/merge
 * @access  Private
 */
export const mergeGuestCart = async (req, res, next) => {
  try {
    const guestItems = Array.isArray(req.body?.items) ? req.body.items : [];
    const cart = await getOrCreateCart(req.user._id);

    for (const guestItem of guestItems.slice(0, 20)) {
      const qty = Math.min(25, Math.max(1, Number(guestItem.quantity) || 1));

      if (guestItem.itemType === 'custom' && guestItem.customization) {
        const resolved = resolveCustomPizzaSelection({
          baseId: guestItem.customization.base?.id || guestItem.customization.baseId,
          sauceId: guestItem.customization.sauce?.id || guestItem.customization.sauceId,
          cheeseIds:
            guestItem.customization.cheeses?.map((c) => c.id) ||
            guestItem.customization.cheeseIds,
          veggieIds:
            guestItem.customization.veggies?.map((v) => v.id) ||
            guestItem.customization.veggieIds,
        });

        if (resolved.valid) {
          cart.items.push({
            itemType: 'custom',
            key: `custom-${crypto.randomBytes(6).toString('hex')}`,
            name: String(guestItem.name || `Custom ${resolved.base.name}`).trim().slice(0, 60),
            size: '12" Custom Hand-Crafted',
            imageKey: 'margherita',
            isVeg: true,
            unitPrice: resolved.unitPrice,
            quantity: qty,
            customization: {
              base: resolved.base,
              sauce: resolved.sauce,
              cheeses: resolved.cheeses,
              veggies: resolved.veggies,
            },
          });
        }
      } else if (guestItem.slug) {
        const pizza = await findCatalogPizza(guestItem.slug);
        if (pizza) {
          const existing = cart.items.find((i) => i.key === pizza.slug);
          if (existing) {
            existing.quantity = Math.min(25, existing.quantity + qty);
            existing.unitPrice = pizza.price;
          } else {
            cart.items.push({
              itemType: 'standard',
              pizzaId: String(pizza._id || ''),
              slug: pizza.slug,
              key: pizza.slug,
              name: pizza.name,
              size: pizza.size || '12" Artisan Hand-Stretched',
              imageKey: pizza.imageKey || 'margherita',
              imageUrl: pizza.imageUrl || '',
              isVeg: Boolean(pizza.isVeg),
              unitPrice: pizza.price,
              quantity: qty,
            });
          }
        }
      }
    }

    await cart.save();
    return res.status(200).json({
      success: true,
      data: formatCartResponse(cart),
    });
  } catch (error) {
    return next(error);
  }
};
