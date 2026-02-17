const mongoose = require('mongoose');

const loyaltyTransactionSchema = new mongoose.Schema(
  {
    customer_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: [true, 'Please provide customer ID'],
    },
    points_earned: {
      type: Number,
      default: 0,
      min: 0,
    },
    points_used: {
      type: Number,
      default: 0,
      min: 0,
    },
    transaction_type: {
      type: String,
      enum: ['purchase', 'redemption', 'bonus', 'adjustment'],
      required: [true, 'Please specify transaction type'],
    },
    related_sale_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Sale',
      default: null,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    points_balance: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
loyaltyTransactionSchema.index({ customer_id: 1, created_at: -1 });
loyaltyTransactionSchema.index({ transaction_type: 1 });

module.exports = mongoose.model('LoyaltyTransaction', loyaltyTransactionSchema);
