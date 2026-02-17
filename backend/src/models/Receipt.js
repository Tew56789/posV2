const mongoose = require('mongoose');

const receiptSchema = new mongoose.Schema(
  {
    receipt_number: {
      type: String,
      required: [true, 'Please provide receipt number'],
      unique: true,
    },
    sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      required: [true, 'Please provide sale reference'],
    },
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      default: null,
    },
    total_amount: {
      type: Number,
      required: [true, 'Please provide total amount'],
      min: 0,
    },
    discount_amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    final_amount: {
      type: Number,
      required: [true, 'Please provide final amount'],
      min: 0,
    },
    payment_method: {
      type: String,
      enum: ['cash', 'card', 'mobile_payment', 'bank_transfer', 'cheque'],
      required: [true, 'Please specify payment method'],
    },
    amount_paid: {
      type: Number,
      required: [true, 'Please provide amount paid'],
      min: 0,
    },
    change_amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    items: [
      {
        product_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
        },
        product_name: String,
        quantity: Number,
        price: Number,
        subtotal: Number,
      },
    ],
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
      default: null,
    },
    print_count: {
      type: Number,
      default: 1,
    },
    is_refunded: {
      type: Boolean,
      default: false,
    },
    refund_reason: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
receiptSchema.index({ receipt_number: 1 });
receiptSchema.index({ sale_id: 1 });
receiptSchema.index({ customer_id: 1 });
receiptSchema.index({ created_at: -1 });

module.exports = mongoose.model('Receipt', receiptSchema);
