const mongoose = require('mongoose');

const SaleItemSchema = new mongoose.Schema(
  {
    sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      required: [true, 'Please provide sale'],
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide product'],
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide quantity'],
      min: 1,
    },
    price: {
      type: Number,
      required: [true, 'Please provide price'],
      min: 0,
    },
    returned_quantity: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

SaleItemSchema.index({ sale_id: 1 });
SaleItemSchema.index({ product_id: 1, createdAt: -1 });

module.exports = mongoose.model('SaleItem', SaleItemSchema);
