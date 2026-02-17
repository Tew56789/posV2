const StockTransfer = require('../models/StockTransfer');
const Product = require('../models/Product');
const { createError } = require('../utils/apiError');
const { applyStockDelta } = require('../utils/stock');
const { runInTransaction } = require('../utils/transaction');
const { recordAudit } = require('../utils/audit');

// Generate transfer reference number
const generateReferenceNumber = async (session) => {
  let countQuery = StockTransfer.countDocuments();
  if (session) countQuery = countQuery.session(session);
  const count = await countQuery;
  return `TRN-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

const ensureTransfer = async (id, session) => {
  let query = StockTransfer.findById(id);
  if (session) query = query.session(session);
  const transfer = await query;
  if (!transfer) {
    throw createError(404, 'Stock transfer not found', 'TRANSFER_NOT_FOUND');
  }
  return transfer;
};

// @desc    Get all stock transfers
// @route   GET /api/inventory/transfers
// @access  Private
exports.getStockTransfers = async (req, res, next) => {
  try {
    const { status, product_id, date_from, date_to } = req.query;
    const query = {};

    if (status) query.transfer_status = status;
    if (product_id) query.product_id = product_id;

    if (date_from || date_to) {
      query.initiated_date = {};
      if (date_from) query.initiated_date.$gte = new Date(date_from);
      if (date_to) query.initiated_date.$lte = new Date(date_to);
    }

    const transfers = await StockTransfer.find(query)
      .populate('product_id')
      .populate('initiated_by', 'name')
      .populate('completed_by', 'name')
      .sort({ initiated_date: -1 });

    res.status(200).json({
      success: true,
      count: transfers.length,
      data: transfers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create stock transfer
// @route   POST /api/inventory/transfers
// @access  Private/Admin
exports.createStockTransfer = async (req, res, next) => {
  try {
    const transfer = await runInTransaction(async (session) => {
      const { product_id, from_location, to_location, quantity, transfer_reason, notes } = req.body;
      const userId = req.user?._id;
      const normalizedQuantity = Number(quantity);

      let productQuery = Product.findById(product_id);
      if (session) productQuery = productQuery.session(session);
      const product = await productQuery;
      if (!product) {
        throw createError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
      }

      if (!Number.isFinite(normalizedQuantity) || normalizedQuantity <= 0) {
        throw createError(400, 'Transfer quantity must be greater than 0', 'INVALID_QUANTITY');
      }

      await applyStockDelta({
        productId: product_id,
        delta: -normalizedQuantity,
        session,
      });

      const referenceNumber = await generateReferenceNumber(session);
      const created = await StockTransfer.create(
        [
          {
            product_id,
            from_location,
            to_location,
            quantity: normalizedQuantity,
            transfer_reason: transfer_reason || 'other',
            initiated_by: userId,
            reference_number: referenceNumber,
            notes: notes || '',
            transfer_status: 'pending',
            stock_reserved: true,
          },
        ],
        session ? { session } : {}
      );
      return created[0];
    });

    res.status(201).json({
      success: true,
      data: transfer,
    });

    await recordAudit(req, {
      action: 'stock_transfer.create',
      entityType: 'stock_transfer',
      entityId: transfer._id,
      metadata: {
        productId: transfer.product_id,
        quantity: transfer.quantity,
        from: transfer.from_location,
        to: transfer.to_location,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transfer
// @route   GET /api/inventory/transfers/:id
// @access  Private
exports.getStockTransfer = async (req, res, next) => {
  try {
    const transfer = await StockTransfer.findById(req.params.id)
      .populate('product_id')
      .populate('initiated_by', 'name')
      .populate('completed_by', 'name');

    if (!transfer) {
      throw createError(404, 'Stock transfer not found', 'TRANSFER_NOT_FOUND');
    }

    res.status(200).json({
      success: true,
      data: transfer,
    });

    await recordAudit(req, {
      action: 'stock_transfer.status.update',
      entityType: 'stock_transfer',
      entityId: transfer._id,
      metadata: {
        status: transfer.transfer_status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update transfer status
// @route   PUT /api/inventory/transfers/:id/status
// @access  Private/Admin
exports.updateTransferStatus = async (req, res, next) => {
  try {
    const transfer = await runInTransaction(async (session) => {
      const { new_status } = req.body;
      const userId = req.user?._id;
      const transfer = await ensureTransfer(req.params.id, session);

      if (transfer.transfer_status === 'completed' && new_status !== 'completed') {
        throw createError(400, 'Cannot change status of completed transfer', 'INVALID_TRANSFER_STATUS');
      }

      if (new_status === 'cancelled' && transfer.stock_reserved) {
        await applyStockDelta({
          productId: transfer.product_id,
          delta: transfer.quantity,
          session,
        });
        transfer.stock_reserved = false;
      }

      transfer.transfer_status = new_status;
      if (new_status === 'completed') {
        transfer.completed_by = userId;
        transfer.completed_date = new Date();
      }

      await transfer.save(session ? { session } : {});
      return transfer;
    });

    res.status(200).json({
      success: true,
      data: transfer,
    });

    await recordAudit(req, {
      action: 'stock_transfer.update',
      entityType: 'stock_transfer',
      entityId: transfer._id,
      metadata: {
        productId: transfer.product_id,
        quantity: transfer.quantity,
        status: transfer.transfer_status,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel transfer
// @route   POST /api/inventory/transfers/:id/cancel
// @access  Private/Admin
exports.cancelStockTransfer = async (req, res, next) => {
  req.body.new_status = 'cancelled';
  return exports.updateTransferStatus(req, res, next);
};

// @desc    Get pending transfers
// @route   GET /api/inventory/transfers/pending
// @access  Private
exports.getPendingTransfers = async (req, res, next) => {
  try {
    const transfers = await StockTransfer.find({ transfer_status: { $in: ['pending', 'in_transit'] } })
      .populate('product_id')
      .populate('initiated_by', 'name')
      .sort({ initiated_date: 1 });

    res.status(200).json({
      success: true,
      count: transfers.length,
      data: transfers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update stock transfer
// @route   PUT /api/inventory/transfers/:id
// @access  Private/Admin
exports.updateStockTransfer = async (req, res, next) => {
  try {
    const transfer = await runInTransaction(async (session) => {
      const { product_id, from_location, to_location, quantity, transfer_reason, notes } = req.body;
      const transfer = await ensureTransfer(req.params.id, session);

      if (transfer.transfer_status === 'completed') {
        throw createError(400, 'Cannot edit completed transfer', 'INVALID_TRANSFER_STATUS');
      }

      const nextProductId = product_id || transfer.product_id;
      const nextQuantity = quantity !== undefined ? Number(quantity) : transfer.quantity;

      if (!Number.isFinite(nextQuantity) || nextQuantity <= 0) {
        throw createError(400, 'Transfer quantity must be greater than 0', 'INVALID_QUANTITY');
      }

      let targetProductQuery = Product.findById(nextProductId);
      if (session) targetProductQuery = targetProductQuery.session(session);
      const targetProduct = await targetProductQuery;
      if (!targetProduct) {
        throw createError(404, 'Product not found', 'PRODUCT_NOT_FOUND');
      }

      if (transfer.stock_reserved) {
        await applyStockDelta({
          productId: transfer.product_id,
          delta: transfer.quantity,
          session,
        });
      }

      await applyStockDelta({
        productId: nextProductId,
        delta: -nextQuantity,
        session,
      });

      transfer.product_id = nextProductId;
      transfer.from_location = from_location || transfer.from_location;
      transfer.to_location = to_location || transfer.to_location;
      transfer.quantity = nextQuantity;
      transfer.transfer_reason = transfer_reason || transfer.transfer_reason || 'other';
      transfer.notes = notes !== undefined ? notes : transfer.notes;
      transfer.stock_reserved = true;

      await transfer.save(session ? { session } : {});
      return transfer;
    });

    res.status(200).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete stock transfer
// @route   DELETE /api/inventory/transfers/:id
// @access  Private/Admin
exports.deleteStockTransfer = async (req, res, next) => {
  try {
    await runInTransaction(async (session) => {
      const transfer = await ensureTransfer(req.params.id, session);
      if (transfer.transfer_status === 'completed') {
        throw createError(400, 'Cannot delete completed transfer', 'INVALID_TRANSFER_STATUS');
      }

      if (transfer.stock_reserved) {
        await applyStockDelta({
          productId: transfer.product_id,
          delta: transfer.quantity,
          session,
        });
      }

      let deleteQuery = StockTransfer.deleteOne({ _id: transfer._id });
      if (session) deleteQuery = deleteQuery.session(session);
      await deleteQuery;
    });

    res.status(200).json({
      success: true,
      message: 'Stock transfer deleted successfully',
    });

    await recordAudit(req, {
      action: 'stock_transfer.delete',
      entityType: 'stock_transfer',
      entityId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
