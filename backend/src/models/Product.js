const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema(
  {
    product_name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
    },
    barcode: {
      type: String,
      required: [true, 'Please provide barcode'],
      unique: true,
      sparse: true,
    },
    category_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please provide category'],
    },
    cost_price: {
      type: Number,
      required: [true, 'Please provide cost price'],
      min: 0,
    },
    selling_price: {
      type: Number,
      required: [true, 'Please provide selling price'],
      min: 0,
    },
    stock_quantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    unit: {
      type: String,
      enum: ['pcs', 'box', 'carton', 'kg', 'liter', 'meter'],
      default: 'pcs',
    },
    image_url: {
      type: String,
      default: null,
    },
    image_filename: {
      type: String,
      default: null,
    }
  },
  { timestamps: true }
);

ProductSchema.index({ stock_quantity: 1 });
ProductSchema.index({ category_id: 1, product_name: 1 });

module.exports = mongoose.model('Product', ProductSchema);
