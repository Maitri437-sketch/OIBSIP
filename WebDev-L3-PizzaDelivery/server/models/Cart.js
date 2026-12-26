import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ['standard', 'custom'],
      required: true,
    },
    // For standard catalog pizzas
    pizzaId: {
      type: String,
      default: '',
    },
    slug: {
      type: String,
      default: '',
    },
    // For custom-built pizzas
    customPizzaRef: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CustomPizza',
      default: null,
    },
    customization: {
      base: {
        id: String,
        name: String,
        price: Number,
      },
      sauce: {
        id: String,
        name: String,
        price: Number,
      },
      cheeses: [
        {
          _id: false,
          id: String,
          name: String,
          price: Number,
        },
      ],
      veggies: [
        {
          _id: false,
          id: String,
          name: String,
          price: Number,
        },
      ],
    },
    key: {
      type: String,
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    size: {
      type: String,
      default: '12" Artisan Hand-Stretched',
    },
    imageKey: {
      type: String,
      default: 'margherita',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      max: 25,
      default: 1,
    },
  },
  { _id: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    items: {
      type: [cartItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;
