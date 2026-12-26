import mongoose from 'mongoose';

const optionSubSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const customPizzaSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    label: {
      type: String,
      trim: true,
      default: 'My Custom Craft',
      maxlength: [60, 'Custom pizza name cannot exceed 60 characters'],
    },
    base: {
      type: optionSubSchema,
      required: true,
    },
    sauce: {
      type: optionSubSchema,
      required: true,
    },
    cheeses: {
      type: [optionSubSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1,
        message: 'Select at least one cheese option',
      },
    },
    veggies: {
      type: [optionSubSchema],
      default: [],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [99, 'Invalid custom pizza price'],
    },
  },
  {
    timestamps: true,
  }
);

const CustomPizza = mongoose.model('CustomPizza', customPizzaSchema);

export default CustomPizza;
