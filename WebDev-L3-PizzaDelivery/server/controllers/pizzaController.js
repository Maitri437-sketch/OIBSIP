import { isDbConnected } from '../config/db.js';
import Pizza from '../models/Pizza.js';
import { seedPizzas } from '../utils/seedData.js';

const applyFilters = (pizzas, query) => {
  const { category, search, featured, popular, veg, sort } = query;
  let result = [...pizzas];

  if (category && category !== 'All') {
    result = result.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  if (featured === 'true') {
    result = result.filter((p) => p.isFeatured);
  }

  if (popular === 'true') {
    result = result.filter((p) => p.isPopular);
  }

  if (veg === 'true') {
    result = result.filter((p) => p.isVeg);
  }

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.tags.some((t) => t.toLowerCase().includes(term)) ||
        p.ingredients.some((i) => i.toLowerCase().includes(term))
    );
  }

  switch (sort) {
    case 'price_asc':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    default:
      result.sort((a, b) => Number(b.isPopular) - Number(a.isPopular) || b.rating - a.rating);
  }

  return result;
};

/**
 * @desc    Fetch pizzas with filtering, search, and sorting
 * @route   GET /api/pizzas
 * @access  Public
 */
export const getPizzas = async (req, res, next) => {
  try {
    const { category, search, featured, popular, veg, sort } = req.query;

    if (isDbConnected()) {
      const filter = { isAvailable: true };

      if (category && category !== 'All') filter.category = category;
      if (featured === 'true') filter.isFeatured = true;
      if (popular === 'true') filter.isPopular = true;
      if (veg === 'true') filter.isVeg = true;

      if (search && search.trim()) {
        const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        filter.$or = [{ name: regex }, { description: regex }, { tags: regex }, { ingredients: regex }];
      }

      let sortOption = { isPopular: -1, rating: -1 };
      if (sort === 'price_asc') sortOption = { price: 1 };
      if (sort === 'price_desc') sortOption = { price: -1 };
      if (sort === 'rating') sortOption = { rating: -1 };

      const dbPizzas = await Pizza.find(filter).sort(sortOption).lean();

      if (dbPizzas.length > 0 || (await Pizza.countDocuments()) > 0) {
        return res.status(200).json({
          success: true,
          source: 'mongodb',
          count: dbPizzas.length,
          data: dbPizzas,
        });
      }
    }

    // Transparently serve labeled development seed catalog until MongoDB is connected & seeded.
    const filteredSeed = applyFilters(
      seedPizzas.map((item) => ({ ...item, _id: `seed-${item.slug}` })),
      req.query
    );

    return res.status(200).json({
      success: true,
      source: 'seed-preview',
      notice: isDbConnected()
        ? 'MongoDB is connected but empty. Run "npm run seed" inside server/ to populate live records.'
        : 'MongoDB is not configured yet. Showing labeled development seed catalog.',
      count: filteredSeed.length,
      data: filteredSeed,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Fetch single pizza by slug or MongoDB ObjectId
 * @route   GET /api/pizzas/:identifier
 * @access  Public
 */
export const getPizzaByIdentifier = async (req, res, next) => {
  try {
    const { identifier } = req.params;

    if (isDbConnected()) {
      const isObjectId = /^[a-f\d]{24}$/i.test(identifier);
      const pizza = isObjectId
        ? await Pizza.findById(identifier).lean()
        : await Pizza.findOne({ slug: identifier.toLowerCase() }).lean();

      if (pizza) {
        return res.status(200).json({
          success: true,
          source: 'mongodb',
          data: pizza,
        });
      }
    }

    const seedMatch = seedPizzas.find(
      (item) => item.slug === identifier.toLowerCase() || `seed-${item.slug}` === identifier
    );

    if (seedMatch) {
      return res.status(200).json({
        success: true,
        source: 'seed-preview',
        data: { ...seedMatch, _id: `seed-${seedMatch.slug}` },
      });
    }

    const error = new Error('Pizza not found');
    error.statusCode = 404;
    return next(error);
  } catch (error) {
    next(error);
  }
};
