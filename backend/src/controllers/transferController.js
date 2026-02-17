const StockTransfer = require('../models/StockTransfer');
const Product = require('../models/Product');

// Generate transfer reference number
const generateReferenceNumber = async () => {
  const count = await StockTransfer.countDocuments();
  return `TRN-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
};

// @desc    Get all stock transfers
// @route   GET /api/inventory/transfers
// @access  Private
exports.getStockTransfers = async (req, res) => {
  try {
    const { status, product_id, date_from, date_to } = req.query;
    let query = {};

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
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create stock transfer
// @route   POST /api/inventory/transfers
// @access  Private
exports.createStockTransfer = async (req, res) => {
  try {
    const { product_id, from_location, to_location, quantity, transfer_reason, notes } = req.body;
    const userId = req.user ? req.user._id : req.body.initiated_by;

    // Validate product
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Check if from location has enough stock
    if (product.stock_quantity < quantity) {
      return res.status(400).json({
        success: false,
        error: `Insufficient stock in ${from_location}. Available: ${product.stock_quantity}`,
      });
    }

    const referenceNumber = await generateReferenceNumber();

    const transfer = await StockTransfer.create({
      product_id,
      from_location,
      to_location,
      quantity,
      transfer_reason: transfer_reason || 'other',
      ...(userId ? { initiated_by: userId } : {}),
      reference_number: referenceNumber,
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single transfer
// @route   GET /api/inventory/transfers/:id
// @access  Private
exports.getStockTransfer = async (req, res) => {
  try {
    const transfer = await StockTransfer.findById(req.params.id)
      .populate('product_id')
      .populate('initiated_by', 'name')
      .populate('completed_by', 'name');

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: 'Stock transfer not found',
      });
    }

    res.status(200).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update transfer status
// @route   PUT /api/inventory/transfers/:id/status
// @access  Private
exports.updateTransferStatus = async (req, res) => {
  try {
    const { new_status } = req.body;
    const userId = req.user ? req.user._id : req.body.completed_by;

    const validStatuses = ['pending', 'in_transit', 'completed', 'cancelled'];
    if (!validStatuses.includes(new_status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid transfer status',
      });
    }

    const transfer = await StockTransfer.findById(req.params.id);
    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: 'Stock transfer not found',
      });
    }

    transfer.transfer_status = new_status;

    if (new_status === 'completed') {
      transfer.completed_by = userId;
      transfer.completed_date = new Date();
    }

    await transfer.save();

    res.status(200).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Cancel transfer
// @route   POST /api/inventory/transfers/:id/cancel
// @access  Private
exports.cancelStockTransfer = async (req, res) => {
  try {
    const transfer = await StockTransfer.findById(req.params.id);

    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: 'Stock transfer not found',
      });
    }

    if (transfer.transfer_status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot cancel completed transfer',
      });
    }

    transfer.transfer_status = 'cancelled';
    await transfer.save();

    res.status(200).json({
      success: true,
      data: transfer,
      message: 'Transfer cancelled successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get pending transfers
// @route   GET /api/inventory/transfers/pending
// @access  Private
exports.getPendingTransfers = async (req, res) => {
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
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update stock transfer
// @route   PUT /api/inventory/transfers/:id
// @access  Private
exports.updateStockTransfer = async (req, res) => {
  try {
    const {
      product_id,
      from_location,
      to_location,
      quantity,
      transfer_reason,
      notes,
    } = req.body;

    const transfer = await StockTransfer.findById(req.params.id);
    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: 'Stock transfer not found',
      });
    }

    if (transfer.transfer_status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot edit completed transfer',
      });
    }

    const targetProductId = product_id || transfer.product_id;
    const targetProduct = await Product.findById(targetProductId);
    if (!targetProduct) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    const normalizedQuantity = quantity !== undefined ? Number(quantity) : transfer.quantity;
    if (!Number.isFinite(normalizedQuantity) || normalizedQuantity <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Transfer quantity must be greater than 0',
      });
    }

    if (targetProduct.stock_quantity < normalizedQuantity) {
      return res.status(400).json({
        success: false,
        error: `Insufficient stock. Available: ${targetProduct.stock_quantity}`,
      });
    }

    transfer.product_id = targetProductId;
    transfer.from_location = from_location || transfer.from_location;
    transfer.to_location = to_location || transfer.to_location;
    transfer.quantity = normalizedQuantity;
    transfer.transfer_reason = transfer_reason || transfer.transfer_reason || 'other';
    transfer.notes = notes !== undefined ? notes : transfer.notes;

    await transfer.save();

    res.status(200).json({
      success: true,
      data: transfer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete stock transfer
// @route   DELETE /api/inventory/transfers/:id
// @access  Private
exports.deleteStockTransfer = async (req, res) => {
  try {
    const transfer = await StockTransfer.findById(req.params.id);
    if (!transfer) {
      return res.status(404).json({
        success: false,
        error: 'Stock transfer not found',
      });
    }

    if (transfer.transfer_status === 'completed') {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete completed transfer',
      });
    }

    await StockTransfer.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Stock transfer deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
