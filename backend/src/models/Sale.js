const mongoose = require('mongoose');

const SaleSchema = new mongoose.Schema(
  {
    total_amount: {
      type: Number,
      required: [true, 'Please provide total amount'],
      min: 0,
    },
    payment_method: {
      type: String,
      enum: ['cash', 'card', 'bank_transfer', 'cheque'],
      default: 'cash',
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user who created this sale'],
    },
    sale_status: {
      type: String,
      enum: ['completed', 'pending', 'partial_returned', 'returned', 'cancelled'],
      default: 'completed',
    },
    refunded_amount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

// Rename createdAt to sale_date in response
SaleSchema.virtual('sale_date').get(function () {
  return this.createdAt;
});

SaleSchema.index({ sale_status: 1, createdAt: -1 });
SaleSchema.index({ created_by: 1, createdAt: -1 });

module.exports = mongoose.model('Sale', SaleSchema);
