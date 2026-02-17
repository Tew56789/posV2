const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    customer_name: {
      type: String,
      required: [true, 'Please provide customer name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide phone number'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    loyalty_points: {
      type: Number,
      default: 0,
      min: 0,
    },
    total_spent: {
      type: Number,
      default: 0,
      min: 0,
    },
    member_status: {
      type: String,
      enum: ['regular', 'silver', 'gold', 'vip'],
      default: 'regular',
    },
    join_date: {
      type: Date,
      default: Date.now,
    },
    birthday: {
      type: Date,
      default: null,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for faster queries
customerSchema.index({ phone: 1 });
customerSchema.index({ created_at: -1 });

module.exports = mongoose.model('Customer', customerSchema);
