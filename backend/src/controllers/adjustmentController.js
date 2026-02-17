const StockAdjustment = require('../models/StockAdjustment');
const Product = require('../models/Product');
const StockAlert = require('../models/StockAlert');
const { createError } = require('../utils/apiError');
const { applyStockDelta } = require('../utils/stock');
const { runInTransaction } = require('../utils/transaction');
const { recordAudit } = require('../utils/audit');

const toSignedDelta = (type, quantity) => {
  const normalized = Number(quantity);
  if (!Number.isFinite(normalized) || normalized <= 0) {
    throw createError(400, 'Quantity must be greater than 0', 'INVALID_QUANTITY');
  }
  return type === 'decrease' ? -normalized : normalized;
};

const updateAlertStatusForProduct = async (productId, session = null) => {
  let alertQuery = StockAlert.findOne({ product_id: productId });
  let productQuery = Product.findById(productId);
  if (session) {
    alertQuery = alertQuery.session(session);
    productQuery = productQuery.session(session);
  }

  const [alert, product] = await Promise.all([alertQuery, productQuery]);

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
    await alert.save({ session });
  }
};

// @desc    Get stock adjustments
// @route   GET /api/inventory/adjustments
// @access  Private
exports.getStockAdjustments = async (req, res, next) => {
  try {
    const { product_id, adjustment_type, reason, date_from, date_to } = req.query;
    const query = {};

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
    next(error);
  }
};

// @desc    Create stock adjustment
// @route   POST /api/inventory/adjustments
// @access  Private/Admin
exports.createStockAdjustment = async (req, res, next) => {
  try {
    const adjustment = await runInTransaction(async (session) => {
      const { product_id, adjustment_type, quantity_changed, reason, description } = req.body;
      const userId = req.user?._id;

      let productQuery = Product.findById(product_id);
      if (session) productQuery = productQuery.session(session);
      const product = await productQuery;
      if (!product) {
        throw createError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
      }

      const delta = toSignedDelta(adjustment_type, quantity_changed);
      const { previousQuantity, newQuantity } = await applyStockDelta({
        productId: product_id,
        delta,
        session,
      });

      const created = await StockAdjustment.create(
        [
          {
            product_id,
            adjustment_type,
            quantity_changed: delta,
            previous_quantity: previousQuantity,
            new_quantity: newQuantity,
            reason,
            description: description || '',
            adjusted_by: userId,
            cost_impact: Math.abs(delta) * (product.cost_price || 0),
          },
        ],
        session ? { session } : {}
      );

      await updateAlertStatusForProduct(product_id, session);
      return created[0];
    });

    res.status(201).json({
      success: true,
      data: adjustment,
    });

    await recordAudit(req, {
      action: 'stock_adjustment.create',
      entityType: 'stock_adjustment',
      entityId: adjustment._id,
      metadata: {
        productId: adjustment.product_id,
        quantityChanged: adjustment.quantity_changed,
        reason: adjustment.reason,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock adjustment by ID
// @route   GET /api/inventory/adjustments/:id
// @access  Private
exports.getStockAdjustment = async (req, res, next) => {
  try {
    const adjustment = await StockAdjustment.findById(req.params.id)
      .populate('product_id')
      .populate('adjusted_by', 'name');

    if (!adjustment) {
      throw createError(404, 'Stock adjustment not found', 'ADJUSTMENT_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: adjustment,
    });

    await recordAudit(req, {
      action: 'stock_adjustment.update',
      entityType: 'stock_adjustment',
      entityId: adjustment._id,
      metadata: {
        productId: adjustment.product_id,
        quantityChanged: adjustment.quantity_changed,
        reason: adjustment.reason,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get stock adjustment history for product
// @route   GET /api/inventory/adjustments/product/:product_id
// @access  Private
exports.getProductAdjustmentHistory = async (req, res, next) => {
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
    next(error);
  }
};

// @desc    Get stock adjustment statistics
// @route   GET /api/inventory/adjustments/stats/:period
// @access  Private
exports.getAdjustmentStats = async (req, res, next) => {
  try {
    const { period } = req.params; // day, week, month, year
    const dateFilter = new Date();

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
    next(error);
  }
};

// @desc    Update stock adjustment
// @route   PUT /api/inventory/adjustments/:id
// @access  Private/Admin
exports.updateStockAdjustment = async (req, res, next) => {
  try {
    const adjustment = await runInTransaction(async (session) => {
      const { product_id, adjustment_type, quantity_changed, reason, description } = req.body;
      let adjustmentQuery = StockAdjustment.findById(req.params.id);
      if (session) adjustmentQuery = adjustmentQuery.session(session);
      const adjustment = await adjustmentQuery;
      if (!adjustment) {
        throw createError(404, 'Stock adjustment not found', 'ADJUSTMENT_NOT_FOUND');
      }
      const oldProductId = String(adjustment.product_id);

      const targetType = adjustment_type || adjustment.adjustment_type;
      const targetQty = quantity_changed !== undefined ? quantity_changed : Math.abs(adjustment.quantity_changed);
      const targetDelta = toSignedDelta(targetType, targetQty);
      const targetProductId = product_id || adjustment.product_id;

      let targetProductQuery = Product.findById(targetProductId);
      if (session) targetProductQuery = targetProductQuery.session(session);
      const targetProduct = await targetProductQuery;
      if (!targetProduct) {
        throw createError(404, 'Target product not found', 'PRODUCT_NOT_FOUND');
      }

      await applyStockDelta({
        productId: adjustment.product_id,
        delta: -adjustment.quantity_changed,
        session,
      });

      const { previousQuantity, newQuantity } = await applyStockDelta({
        productId: targetProductId,
        delta: targetDelta,
        session,
      });

      adjustment.product_id = targetProductId;
      adjustment.adjustment_type = targetType;
      adjustment.quantity_changed = targetDelta;
      adjustment.previous_quantity = previousQuantity;
      adjustment.new_quantity = newQuantity;
      adjustment.reason = reason || adjustment.reason;
      adjustment.description = description !== undefined ? description : adjustment.description;
      adjustment.adjusted_by = req.user?._id || adjustment.adjusted_by;
      adjustment.cost_impact = Math.abs(targetDelta) * (targetProduct.cost_price || 0);
      await adjustment.save(session ? { session } : {});

      await updateAlertStatusForProduct(oldProductId, session);
      if (oldProductId !== String(targetProductId)) {
        await updateAlertStatusForProduct(targetProductId, session);
      }
      return adjustment;
    });

    res.status(200).json({
      success: true,
      data: adjustment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete stock adjustment
// @route   DELETE /api/inventory/adjustments/:id
// @access  Private/Admin
exports.deleteStockAdjustment = async (req, res, next) => {
  try {
    await runInTransaction(async (session) => {
      let adjustmentQuery = StockAdjustment.findById(req.params.id);
      if (session) adjustmentQuery = adjustmentQuery.session(session);
      const adjustment = await adjustmentQuery;
      if (!adjustment) {
        throw createError(404, 'Stock adjustment not found', 'ADJUSTMENT_NOT_FOUND');
      }

      await applyStockDelta({
        productId: adjustment.product_id,
        delta: -adjustment.quantity_changed,
        session,
      });

      let deleteQuery = StockAdjustment.deleteOne({ _id: adjustment._id });
      if (session) deleteQuery = deleteQuery.session(session);
      await deleteQuery;
      await updateAlertStatusForProduct(adjustment.product_id, session);
    });

    res.status(200).json({
      success: true,
      message: 'Stock adjustment deleted successfully',
    });

    await recordAudit(req, {
      action: 'stock_adjustment.delete',
      entityType: 'stock_adjustment',
      entityId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
