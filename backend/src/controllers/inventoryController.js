const StockAlert = require('../models/StockAlert');
const Product = require('../models/Product');

// @desc    Get all stock alerts
// @route   GET /api/inventory/alerts
// @access  Private
exports.getStockAlerts = async (req, res) => {
  try {
    const { status, product_id } = req.query;
    let query = {};

    if (status) {
      query.alert_status = status;
    }

    if (product_id) {
      query.product_id = product_id;
    }

    const alerts = await StockAlert.find(query)
      .populate('product_id')
      .sort({ updated_at: -1 });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create stock alert
// @route   POST /api/inventory/alerts
// @access  Private
exports.createStockAlert = async (req, res) => {
  try {
    const { product_id, minimum_level, maximum_level, reorder_quantity } = req.body;

    // Validate product exists
    const product = await Product.findById(product_id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Check if alert already exists for this product
    const existingAlert = await StockAlert.findOne({ product_id });
    if (existingAlert) {
      return res.status(400).json({
        success: false,
        error: 'Stock alert already exists for this product',
      });
    }

    const alert = await StockAlert.create({
      product_id,
      minimum_level,
      maximum_level,
      reorder_quantity,
    });

    res.status(201).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update stock alert
// @route   PUT /api/inventory/alerts/:id
// @access  Private
exports.updateStockAlert = async (req, res) => {
  try {
    const alert = await StockAlert.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Stock alert not found',
      });
    }

    res.status(200).json({
      success: true,
      data: alert,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete stock alert
// @route   DELETE /api/inventory/alerts/:id
// @access  Private
exports.deleteStockAlert = async (req, res) => {
  try {
    const alert = await StockAlert.findByIdAndDelete(req.params.id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Stock alert not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Stock alert deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get low stock products
// @route   GET /api/inventory/low-stock
// @access  Private
exports.getLowStockProducts = async (req, res) => {
  try {
    const alerts = await StockAlert.find({ alert_status: { $in: ['warning', 'critical'] } })
      .populate('product_id')
      .sort({ alert_status: -1 });

    const lowStockProducts = alerts.filter((alert) => {
      const product = alert.product_id;
      return product.stock_quantity <= alert.minimum_level;
    });

    res.status(200).json({
      success: true,
      count: lowStockProducts.length,
      data: lowStockProducts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Check and update alert status
// @route   POST /api/inventory/alerts/check/:product_id
// @access  Private
exports.checkAlertStatus = async (req, res) => {
  try {
    const alert = await StockAlert.findOne({ product_id: req.params.product_id });

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Stock alert not found',
      });
    }

    const product = await Product.findById(req.params.product_id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: 'Product not found',
      });
    }

    // Update alert status based on stock level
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
      if (newStatus !== 'normal') {
        alert.last_alert_date = new Date();
      }
      await alert.save();
    }

    res.status(200).json({
      success: true,
      data: {
        alert,
        product: {
          id: product._id,
          name: product.product_name,
          current_stock: product.stock_quantity,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
