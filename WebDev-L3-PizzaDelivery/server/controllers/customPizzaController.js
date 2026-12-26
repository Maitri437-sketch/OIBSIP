import CustomPizza from '../models/CustomPizza.js';
import {
  CUSTOMIZATION_OPTIONS,
  resolveCustomPizzaSelection,
} from '../utils/customizationOptions.js';

/**
 * @desc    Return authoritative custom pizza builder ingredients & prices
 * @route   GET /api/custom-pizzas/options
 * @access  Public
 */
export const getCustomizationOptions = (_req, res) => {
  res.status(200).json({
    success: true,
    data: CUSTOMIZATION_OPTIONS,
  });
};

/**
 * @desc    List saved custom pizzas belonging to authenticated user
 * @route   GET /api/custom-pizzas/mine
 * @access  Private
 */
export const getMyCustomPizzas = async (req, res, next) => {
  try {
    const pizzas = await CustomPizza.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    res.status(200).json({
      success: true,
      count: pizzas.length,
      data: pizzas,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Validate and save a custom pizza with server-computed price
 * @route   POST /api/custom-pizzas
 * @access  Private
 */
export const createCustomPizza = async (req, res, next) => {
  try {
    const { label, baseId, sauceId, cheeseIds, veggieIds } = req.body;
    const resolved = resolveCustomPizzaSelection({ baseId, sauceId, cheeseIds, veggieIds });

    if (!resolved.valid) {
      return res.status(400).json({ success: false, message: resolved.message });
    }

    const customPizza = await CustomPizza.create({
      user: req.user._id,
      label: String(label || `${resolved.base.name} Craft`).trim().slice(0, 60),
      base: resolved.base,
      sauce: resolved.sauce,
      cheeses: resolved.cheeses,
      veggies: resolved.veggies,
      unitPrice: resolved.unitPrice,
    });

    return res.status(201).json({
      success: true,
      message: 'Custom pizza saved!',
      data: customPizza,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update a saved custom pizza owned by authenticated user
 * @route   PUT /api/custom-pizzas/:id
 * @access  Private
 */
export const updateCustomPizza = async (req, res, next) => {
  try {
    const existing = await CustomPizza.findOne({ _id: req.params.id, user: req.user._id });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Custom pizza not found.' });
    }

    const { label, baseId, sauceId, cheeseIds, veggieIds } = req.body;
    const resolved = resolveCustomPizzaSelection({ baseId, sauceId, cheeseIds, veggieIds });

    if (!resolved.valid) {
      return res.status(400).json({ success: false, message: resolved.message });
    }

    if (label !== undefined) {
      existing.label = String(label).trim().slice(0, 60) || existing.label;
    }
    existing.base = resolved.base;
    existing.sauce = resolved.sauce;
    existing.cheeses = resolved.cheeses;
    existing.veggies = resolved.veggies;
    existing.unitPrice = resolved.unitPrice;
    await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Custom pizza updated!',
      data: existing,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a saved custom pizza owned by authenticated user
 * @route   DELETE /api/custom-pizzas/:id
 * @access  Private
 */
export const deleteCustomPizza = async (req, res, next) => {
  try {
    const deleted = await CustomPizza.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Custom pizza not found.' });
    }

    return res.status(200).json({
      success: true,
      message: 'Custom pizza deleted.',
    });
  } catch (error) {
    return next(error);
  }
};
