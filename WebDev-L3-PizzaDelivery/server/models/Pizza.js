import mongoose from 'mongoose';

const pizzaSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Pizza name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: [100, 'Tagline cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Classic', 'Signature', 'Spicy', 'Gourmet', 'Cheese Lovers'],
      index: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [99, 'Price must be at least 99'],
    },
    originalPrice: {
      type: Number,
      min: [99, 'Original price must be at least 99'],
    },
    size: {
      type: String,
      default: '12" Artisan Hand-Stretched',
    },
    imageKey: {
      type: String,
      required: true,
      trim: true,
    },
    imageUrl: {
      type: String,
      default: '',
    },
    isVeg: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    isPopular: {
      type: Boolean,
      default: false,
      index: true,
    },
    spiceLevel: {
      type: Number,
      min: 0,
      max: 3,
      default: 0,
    },
    prepTime: {
      type: String,
      default: '18–22 min',
    },
    calories: {
      type: String,
      default: '780 kcal',
    },
    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 4.8,
    },
    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    ingredients: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

pizzaSchema.index({ name: 'text', description: 'text', tags: 'text' });

const Pizza = mongoose.model('Pizza', pizzaSchema);

export default Pizza;
