const mongoose = require('mongoose');

const cashShiftSchema = new mongoose.Schema(
  {
    opened_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'closed'],
      default: 'open',
    },
    opening_cash: {
      type: Number,
      required: true,
      min: 0,
    },
    closing_cash_counted: {
      type: Number,
      default: null,
      min: 0,
    },
    expected_cash: {
      type: Number,
      default: null,
    },
    cash_difference: {
      type: Number,
      default: null,
    },
    cash_sales_total: {
      type: Number,
      default: 0,
    },
    cash_refund_total: {
      type: Number,
      default: 0,
    },
    total_transactions: {
      type: Number,
      default: 0,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
    opened_at: {
      type: Date,
      default: Date.now,
    },
    closed_at: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

cashShiftSchema.index({ opened_by: 1, status: 1, opened_at: -1 });
cashShiftSchema.index({ status: 1, opened_at: -1 });

module.exports = mongoose.model('CashShift', cashShiftSchema);
