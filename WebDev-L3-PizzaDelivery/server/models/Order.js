import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    itemType: {
      type: String,
      enum: ['standard', 'custom'],
      required: true,
    },
    slug: { type: String, default: '' },
    name: { type: String, required: true, trim: true },
    size: { type: String, default: '12" Artisan Hand-Stretched' },
    imageKey: { type: String, default: 'margherita' },
    imageUrl: { type: String, default: '' },
    isVeg: { type: Boolean, default: true },
    unitPrice: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 0 },
    customization: {
      base: { id: String, name: String, price: Number },
      sauce: { id: String, name: String, price: Number },
      cheeses: [{ _id: false, id: String, name: String, price: Number }],
      veggies: [{ _id: false, id: String, name: String, price: Number }],
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Order must contain at least one item.',
      },
    },
    deliveryAddress: {
      fullName: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      street: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
      notes: { type: String, trim: true, default: '' },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      tax: { type: Number, required: true, min: 0 },
      deliveryFee: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 1 },
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    orderStatus: {
      type: String,
      enum: [
        'pending_payment',
        'Order Received',
        'In Kitchen',
        'Sent to Delivery',
        'Delivered',
        'Cancelled',
      ],
      default: 'pending_payment',
      index: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    razorpayOrderId: {
      type: String,
      index: true,
      default: '',
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    stockDeducted: {
      type: Boolean,
      default: false,
    },
    confirmedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ user: 1, createdAt: -1 });

const Order = mongoose.model('Order', orderSchema);

export default Order;
