const Purchase = require('../models/Purchase');
const PurchaseItem = require('../models/PurchaseItem');
const Product = require('../models/Product');

// @route   POST /api/purchases
// @access  PRIVATE/ADMIN
exports.createPurchase = async (req, res, next) => {
  try {
    const { supplier_id, items } = req.body;

    if (!supplier_id || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide supplier and at least one item',
      });
    }

    // Calculate total cost
    let total_cost = 0;
    for (let item of items) {
      total_cost += item.cost_price * item.quantity;
    }

    // Create purchase
    const purchase = await Purchase.create({
      supplier_id,
      total_cost,
      created_by: req.user.id,
      purchase_status: 'completed',
    });

    // Create purchase items and update product stock
    for (let item of items) {
      await PurchaseItem.create({
        purchase_id: purchase._id,
        product_id: item.product_id,
        quantity: item.quantity,
        cost_price: item.cost_price,
      });

      // Increase product stock
      await Product.findByIdAndUpdate(
        item.product_id,
        { $inc: { stock_quantity: item.quantity } },
        { new: true }
      );
    }

    const purchaseWithItems = await Purchase.findById(purchase._id)
      .populate('supplier_id')
      .populate('created_by');

    const purchaseItems = await PurchaseItem.find({ purchase_id: purchase._id }).populate('product_id');

    res.status(201).json({
      success: true,
      message: 'Purchase created successfully',
      data: {
        ...purchase.toObject(),
        items: purchaseItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/purchases
// @access  PRIVATE
exports.getPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.find()
      .populate('supplier_id')
      .populate('created_by', 'name username')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/purchases/:id
// @access  PRIVATE
exports.getPurchase = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('supplier_id')
      .populate('created_by');

    if (!purchase) {
      return res.status(404).json({
        success: false,
        message: 'Purchase not found',
      });
    }

    const items = await PurchaseItem.find({ purchase_id: purchase._id }).populate('product_id');

    res.status(200).json({
      success: true,
      data: {
        ...purchase.toObject(),
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};
