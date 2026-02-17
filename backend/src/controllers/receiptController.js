const Receipt = require('../models/Receipt');
const Sale = require('../models/Sale');

// @desc    Get all receipts
// @route   GET /api/receipts
// @access  Private
exports.getReceipts = async (req, res) => {
  try {
    const { search, date_from, date_to } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { receipt_number: { $regex: search, $options: 'i' } },
      ];
    }

    if (date_from || date_to) {
      query.created_at = {};
      if (date_from) {
        query.created_at.$gte = new Date(date_from);
      }
      if (date_to) {
        query.created_at.$lte = new Date(date_to);
      }
    }

    const receipts = await Receipt.find(query)
      .populate('sale_id')
      .populate('customer_id')
      .populate('created_by')
      .sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: receipts.length,
      data: receipts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single receipt
// @route   GET /api/receipts/:id
// @access  Private
exports.getReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findById(req.params.id)
      .populate('sale_id')
      .populate('customer_id')
      .populate('created_by');

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create receipt from sale
// @route   POST /api/receipts
// @access  Private
exports.createReceipt = async (req, res) => {
  try {
    const {
      sale_id,
      customer_id,
      total_amount,
      discount_amount = 0,
      final_amount,
      payment_method,
      amount_paid,
      change_amount = 0,
      items = [],
    } = req.body;

    // Validate required fields
    if (!sale_id || !total_amount || !final_amount || !payment_method || amount_paid === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: sale_id, total_amount, final_amount, payment_method, amount_paid',
      });
    }


    let createdBy = null;
    if (req.user && req.user._id) {
      createdBy = req.user._id;
    } else if (req.body.created_by) {
      createdBy = req.body.created_by;
    }

    // Generate receipt number
    const count = await Receipt.countDocuments();
    const receiptNumber = `RCP-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;

    const receiptData = {
      receipt_number: receiptNumber,
      sale_id,
      customer_id: customer_id || null,
      total_amount,
      discount_amount,
      final_amount,
      payment_method,
      amount_paid,
      change_amount,
      items,
    };
    if (createdBy) receiptData.created_by = createdBy;

    const receipt = await Receipt.create(receiptData);

    res.status(201).json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    console.error('Receipt creation error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      details: error.errors ? Object.keys(error.errors).map(k => `${k}: ${error.errors[k].message}`) : [],
    });
  }
};

// @desc    Update receipt
// @route   PUT /api/receipts/:id
// @access  Private
exports.updateReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      data: receipt,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete receipt
// @route   DELETE /api/receipts/:id
// @access  Private
exports.deleteReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findByIdAndDelete(req.params.id);

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Receipt deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Print receipt
// @route   POST /api/receipts/:id/print
// @access  Private
exports.printReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findByIdAndUpdate(
      req.params.id,
      { $inc: { print_count: 1 } },
      { new: true }
    ).populate('customer_id');

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      data: receipt,
      message: 'Receipt sent to printer',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Reprint receipt
// @route   POST /api/receipts/:id/reprint
// @access  Private
exports.reprintReceipt = async (req, res) => {
  try {
    const receipt = await Receipt.findByIdAndUpdate(
      req.params.id,
      { $inc: { print_count: 1 } },
      { new: true }
    );

    if (!receipt) {
      return res.status(404).json({
        success: false,
        error: 'Receipt not found',
      });
    }

    res.status(200).json({
      success: true,
      data: receipt,
      message: 'Receipt sent to printer for reprint',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get receipt statistics
// @route   GET /api/receipts/stats/monthly
// @access  Private
exports.getReceiptStats = async (req, res) => {
  try {
    const { month, year } = req.query;

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 1);

    const stats = await Receipt.aggregate([
      {
        $match: {
          created_at: {
            $gte: startDate,
            $lt: endDate,
          },
        },
      },
      {
        $group: {
          _id: null,
          total_receipts: { $sum: 1 },
          total_revenue: { $sum: '$final_amount' },
          total_discount: { $sum: '$discount_amount' },
          average_receipt: { $avg: '$final_amount' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: stats[0] || {
        total_receipts: 0,
        total_revenue: 0,
        total_discount: 0,
        average_receipt: 0,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
