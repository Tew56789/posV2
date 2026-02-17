const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema(
  {
    coupon_code: {
      type: String,
      required: [true, 'Please provide coupon code'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    discount_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Discount',
      required: [true, 'Please provide discount reference'],
    },
    coupon_type: {
      type: String,
      enum: ['one_time', 'multi_use'],
      default: 'one_time',
    },
    max_uses: {
      type: Number,
      default: 1,
      min: 1,
    },
    current_uses: {
      type: Number,
      default: 0,
      min: 0,
    },
    valid_from: {
      type: Date,
      required: [true, 'Please provide valid from date'],
    },
    valid_to: {
      type: Date,
      required: [true, 'Please provide valid to date'],
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    used_by: [
      {
        customer_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Customer',
        },
        sale_id: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Sale',
        },
        used_date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
couponSchema.index({ coupon_code: 1 });
couponSchema.index({ is_active: 1, valid_from: 1, valid_to: 1 });

module.exports = mongoose.model('Coupon', couponSchema);
