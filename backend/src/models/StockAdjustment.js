const mongoose = require('mongoose');

const stockAdjustmentSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide product ID'],
    },
    adjustment_type: {
      type: String,
      enum: ['increase', 'decrease', 'physical_count'],
      required: [true, 'Please specify adjustment type'],
    },
    quantity_changed: {
      type: Number,
      required: [true, 'Please provide quantity changed'],
    },
    previous_quantity: {
      type: Number,
      required: true,
    },
    new_quantity: {
      type: Number,
      required: true,
    },
    reason: {
      type: String,
      enum: ['damaged', 'loss', 'return', 'expired', 'physical_inventory', 'manual_adjustment', 'correction'],
      required: [true, 'Please specify reason'],
    },
    description: {
      type: String,
      default: '',
    },
    adjusted_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user ID'],
    },
    adjustment_date: {
      type: Date,
      default: Date.now,
    },
    cost_impact: {
      type: Number,
      default: 0, // Cost per unit × quantity changed
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
stockAdjustmentSchema.index({ product_id: 1, adjustment_date: -1 });
stockAdjustmentSchema.index({ adjustment_type: 1 });
stockAdjustmentSchema.index({ adjusted_by: 1 });

module.exports = mongoose.model('StockAdjustment', stockAdjustmentSchema);
