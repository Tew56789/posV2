const mongoose = require('mongoose');

const SupplierSchema = new mongoose.Schema(
  {
    supplier_name: {
      type: String,
      required: [true, 'Please provide supplier name'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Please provide phone number'],
    },
    address: {
      type: String,
      required: [true, 'Please provide address'],
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Supplier', SupplierSchema);
