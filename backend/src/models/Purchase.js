const mongoose = require('mongoose');

const PurchaseSchema = new mongoose.Schema(
  {
    supplier_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier',
      required: [true, 'Please provide supplier'],
    },
    total_cost: {
      type: Number,
      required: [true, 'Please provide total cost'],
      min: 0,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Please provide user who created this purchase'],
    },
    purchase_status: {
      type: String,
      enum: ['completed', 'pending', 'cancelled'],
      default: 'completed',
    },
  },
  { timestamps: true }
);

// Rename createdAt to purchase_date in response
PurchaseSchema.virtual('purchase_date').get(function () {
  return this.createdAt;
});

module.exports = mongoose.model('Purchase', PurchaseSchema);
