const mongoose = require('mongoose');

const saleReturnItemSchema = new mongoose.Schema(
  {
    sale_item_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SaleItem',
      required: true,
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.000001,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    line_total: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const saleReturnSchema = new mongoose.Schema(
  {
    sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      required: true,
    },
    items: {
      type: [saleReturnItemSchema],
      validate: {
        validator: (value) => Array.isArray(value) && value.length > 0,
        message: 'At least one return item is required',
      },
    },
    refund_amount: {
      type: Number,
      required: true,
      min: 0,
    },
    reason: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    refunded_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    refund_method: {
      type: String,
      enum: ['cash', 'card', 'bank_transfer', 'cheque', 'store_credit'],
      default: 'cash',
    },
  },
  { timestamps: true }
);

saleReturnSchema.index({ sale_id: 1, createdAt: -1 });
saleReturnSchema.index({ refunded_by: 1, createdAt: -1 });

module.exports = mongoose.model('SaleReturn', saleReturnSchema);
