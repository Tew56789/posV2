const mongoose = require('mongoose');

const discountSchema = new mongoose.Schema(
  {
    discount_name: {
      type: String,
      required: [true, 'Please provide discount name'],
      trim: true,
    },
    discount_type: {
      type: String,
      enum: ['fixed', 'percentage', 'bogo', 'volume'],
      required: [true, 'Please specify discount type'],
    },
    discount_value: {
      type: Number,
      required: [true, 'Please provide discount value'],
      min: 0,
    },
    min_amount: {
      type: Number,
      default: 0,
      min: 0,
    },
    applicable_products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    applicable_categories: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
      },
    ],
    start_date: {
      type: Date,
      required: [true, 'Please provide start date'],
    },
    end_date: {
      type: Date,
      required: [true, 'Please provide end date'],
    },
    is_active: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
discountSchema.index({ is_active: 1, start_date: 1, end_date: 1 });
discountSchema.index({ discount_type: 1 });

module.exports = mongoose.model('Discount', discountSchema);
