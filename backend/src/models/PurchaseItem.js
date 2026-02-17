const mongoose = require('mongoose');

const PurchaseItemSchema = new mongoose.Schema(
  {
    purchase_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Purchase',
      required: [true, 'Please provide purchase'],
    },
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: [true, 'Please provide product'],
    },
    quantity: {
      type: Number,
      required: [true, 'Please provide quantity'],
      min: 1,
    },
    cost_price: {
      type: Number,
      required: [true, 'Please provide cost price'],
      min: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('PurchaseItem', PurchaseItemSchema);
