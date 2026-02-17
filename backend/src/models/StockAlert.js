const mongoose = require('mongoose');

const stockAlertSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide product ID'],
    },
    minimum_level: {
      type: Number,
      required: [true, 'Please provide minimum stock level'],
      min: 0,
    },
    maximum_level: {
      type: Number,
      required: [true, 'Please provide maximum stock level'],
      min: 0,
    },
    reorder_quantity: {
      type: Number,
      required: [true, 'Please provide reorder quantity'],
      min: 0,
    },
    alert_type: {
      type: String,
      enum: ['low_stock', 'overstock', 'critical'],
      default: 'low_stock',
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    alert_status: {
      type: String,
      enum: ['normal', 'warning', 'critical', 'overstock'],
      default: 'normal',
    },
    last_alert_date: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
stockAlertSchema.index({ product_id: 1 });
stockAlertSchema.index({ is_active: 1, alert_status: 1 });

module.exports = mongoose.model('StockAlert', stockAlertSchema);
