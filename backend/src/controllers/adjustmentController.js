const StockAdjustment = require('../models/StockAdjustment');
const Product = require('../models/Product');
const StockAlert = require('../models/StockAlert');

const updateAlertStatusForProduct = async (productId) => {
  const [alert, product] = await Promise.all([
    StockAlert.findOne({ product_id: productId }),
    Product.findById(productId),
  ]);

  if (!alert || !product) return;

  let newStatus = 'normal';
  if (product.stock_quantity <= alert.minimum_level * 0.5) {
    newStatus = 'critical';
  } else if (product.stock_quantity <= alert.minimum_level) {
    newStatus = 'warning';
  } else if (product.stock_quantity > alert.maximum_level) {
    newStatus = 'overstock';
  }

  if (newStatus !== alert.alert_status) {
    alert.alert_status = newStatus;
    await alert.save();
  }
};

// @desc    Get stock adjustments
// @route   GET /api/inventory/adjustments
// @access  Private
exports.getStockAdjustments = async (req, res) => {
  try {
    const { product_id, adjustment_type, reason, date_from, date_to } = req.query;
    let query = {};

    if (product_id) query.product_id = product_id;
    if (adjustment_type) query.adjustment_type = adjustment_type;
    if (reason) query.reason = reason;

    if (date_from || date_to) {
      query.adjustment_date = {};
      if (date_from) query.adjustment_date.$gte = new Date(date_from);
      if (date_to) query.adjustment_date.$lte = new Date(date_to);
    }

    const adjustments = await StockAdjustment.find(query)
      .populate('product_id')
      .populate('adjusted_by', 'name')
      .sort({ adjustment_date: -1 });

    res.status(200).json({
      success: true,
      count: adjustments.length,
      data: adjustments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create stock adjustment
// @route   POST /api/inventory/adjustments
// @access  Private
exports.createStockAdjustment = async (req, res) => {
  try {
    const { product_id, adjustment_type, quantity_changed, reason, description } = req.body;
    const userId = req.user ? req.user._id : req.body.adjusted_by;

    // Get product
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    const previousQuantity = product.stock_quantity;
    let newQuantity = previousQuantity;

    if (adjustment_type === 'increase') {
      newQuantity = previousQuantity + quantity_changed;
    } else if (adjustment_type === 'decrease') {
      newQuantity = previousQuantity - quantity_changed;
      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          error: 'Cannot reduce stock below 0',
        });
      }
    }

    // Calculate cost impact
    const costImpact = (quantity_changed * product.cost_price) || 0;

    // Create adjustment record
    const adjustment = await StockAdjustment.create({
      product_id,
      adjustment_type,
      quantity_changed: adjustment_type === 'decrease' ? -quantity_changed : quantity_changed,
      previous_quantity: previousQuantity,
      new_quantity: newQuantity,
      reason,
      description: description || '',
      ...(userId ? { adjusted_by: userId } : {}),
      cost_impact: costImpact,
    });

    // Update product stock
    product.stock_quantity = newQuantity;
    await product.save();

    // Check and update alerts
    const alert = await StockAlert.findOne({ product_id });
    if (alert) {
      let newStatus = 'normal';
      if (newQuantity <= alert.minimum_level * 0.5) {
        newStatus = 'critical';
      } else if (newQuantity <= alert.minimum_level) {
        newStatus = 'warning';
      } else if (newQuantity > alert.maximum_level) {
        newStatus = 'overstock';
      }

      if (newStatus !== alert.alert_status) {
        alert.alert_status = newStatus;
        await alert.save();
      }
    }

    res.status(201).json({
      success: true,
      data: adjustment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get stock adjustment by ID
// @route   GET /api/inventory/adjustments/:id
// @access  Private
exports.getStockAdjustment = async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id)
      .populate('product_id')
      .populate('adjusted_by', 'name');

    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: 'Stock adjustment not found',
      });
    }

    res.status(200).json({
      success: true,
      data: adjustment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get stock adjustment history for product
// @route   GET /api/inventory/adjustments/product/:product_id
// @access  Private
exports.getProductAdjustmentHistory = async (req, res) => {
  try {
    const adjustments = await StockAdjustment.find({ product_id: req.params.product_id })
      .populate('adjusted_by', 'name')
      .sort({ adjustment_date: -1 });

    res.status(200).json({
      success: true,
      count: adjustments.length,
      data: adjustments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get stock adjustment statistics
// @route   GET /api/inventory/adjustments/stats/:period
// @access  Private
exports.getAdjustmentStats = async (req, res) => {
  try {
    const { period } = req.params; // day, week, month, year
    let dateFilter = new Date();

    if (period === 'day') {
      dateFilter.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      dateFilter.setDate(dateFilter.getDate() - 7);
    } else if (period === 'month') {
      dateFilter.setMonth(dateFilter.getMonth() - 1);
    } else if (period === 'year') {
      dateFilter.setFullYear(dateFilter.getFullYear() - 1);
    }

    const stats = await StockAdjustment.aggregate([
      {
        $match: {
          adjustment_date: { $gte: dateFilter },
        },
      },
      {
        $group: {
          _id: '$reason',
          count: { $sum: 1 },
          total_quantity: { $sum: '$quantity_changed' },
          total_cost_impact: { $sum: '$cost_impact' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update stock adjustment
// @route   PUT /api/inventory/adjustments/:id
// @access  Private
exports.updateStockAdjustment = async (req, res) => {
  try {
    const {
      product_id,
      adjustment_type,
      quantity_changed,
      reason,
      description,
    } = req.body;

    const adjustment = await StockAdjustment.findById(req.params.id);
    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: 'Stock adjustment not found',
      });
    }

    const oldProduct = await Product.findById(adjustment.product_id);
    if (!oldProduct) {
      return res.status(404).json({
        success: false,
        error: 'Original product not found',
      });
    }

    // Revert previous adjustment effect
    oldProduct.stock_quantity = adjustment.previous_quantity;
    await oldProduct.save();

    const targetProductId = product_id || adjustment.product_id;
    const targetProduct = await Product.findById(targetProductId);
    if (!targetProduct) {
      return res.status(404).json({
        success: false,
        error: 'Target product not found',
      });
    }

    const normalizedType = adjustment_type || adjustment.adjustment_type;
    const rawQty = quantity_changed !== undefined
      ? Number(quantity_changed)
      : Math.abs(adjustment.quantity_changed);
    const normalizedQty = Math.abs(rawQty);

    if (!Number.isFinite(normalizedQty) || normalizedQty <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Quantity must be greater than 0',
      });
    }

    const previousQuantity = targetProduct.stock_quantity;
    let newQuantity = previousQuantity;

    if (normalizedType === 'increase') {
      newQuantity = previousQuantity + normalizedQty;
    } else if (normalizedType === 'decrease') {
      newQuantity = previousQuantity - normalizedQty;
      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          error: 'Cannot reduce stock below 0',
        });
      }
    }

    adjustment.product_id = targetProductId;
    adjustment.adjustment_type = normalizedType;
    adjustment.quantity_changed = normalizedType === 'decrease' ? -normalizedQty : normalizedQty;
    adjustment.previous_quantity = previousQuantity;
    adjustment.new_quantity = newQuantity;
    adjustment.reason = reason || adjustment.reason;
    adjustment.description = description !== undefined ? description : adjustment.description;
    adjustment.adjusted_by = req.user ? req.user._id : adjustment.adjusted_by;
    adjustment.cost_impact = normalizedQty * (targetProduct.cost_price || 0);
    await adjustment.save();

    targetProduct.stock_quantity = newQuantity;
    await targetProduct.save();

    await updateAlertStatusForProduct(oldProduct._id);
    if (String(oldProduct._id) !== String(targetProduct._id)) {
      await updateAlertStatusForProduct(targetProduct._id);
    }

    res.status(200).json({
      success: true,
      data: adjustment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete stock adjustment
// @route   DELETE /api/inventory/adjustments/:id
// @access  Private
exports.deleteStockAdjustment = async (req, res) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id);
    if (!adjustment) {
      return res.status(404).json({
        success: false,
        error: 'Stock adjustment not found',
      });
    }

    const product = await Product.findById(adjustment.product_id);
    if (product) {
      // Revert stock to state before this adjustment record.
      product.stock_quantity = adjustment.previous_quantity;
      await product.save();
      await updateAlertStatusForProduct(product._id);
    }

    await StockAdjustment.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Stock adjustment deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
