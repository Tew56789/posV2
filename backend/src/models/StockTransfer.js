const mongoose = require('mongoose');

const stockTransferSchema = new mongoose.Schema(
  {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide product ID'],
    },
    from_location: {
      type: String,
      required: [true, 'Please provide source location'],
    },
    to_location: {
      type: String,
      required: [true, 'Please provide destination location'],
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide transfer quantity'],
      min: 1,
    },
    transfer_reason: {
      type: String,
      enum: ['rebalance', 'store_opening', 'store_closing', 'seasonal', 'customer_request', 'other'],
      required: [true, 'Please specify transfer reason'],
    },
    transfer_status: {
      type: String,
      enum: ['pending', 'in_transit', 'completed', 'cancelled'],
      default: 'pending',
    },
    stock_reserved: {
      type: Boolean,
      default: false,
    },
    initiated_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user ID'],
    },
    completed_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    initiated_date: {
      type: Date,
      default: Date.now,
    },
    completed_date: {
      type: Date,
      default: null,
    },
    reference_number: {
      type: String,
      unique: true,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
stockTransferSchema.index({ product_id: 1 });
stockTransferSchema.index({ transfer_status: 1 });
stockTransferSchema.index({ initiated_date: -1 });
stockTransferSchema.index({ reference_number: 1 });

module.exports = mongoose.model('StockTransfer', stockTransferSchema);
