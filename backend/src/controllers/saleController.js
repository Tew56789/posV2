const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const Product = require('../models/Product');

// @route   POST /api/sales
// @access  PRIVATE
exports.createSale = async (req, res, next) => {
  try {
    const { items, payment_method } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one item',
      });
    }

    // Validate stock and calculate total
    let total_amount = 0;
    for (let item of items) {
      const product = await Product.findById(item.product_id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Product ${item.product_id} not found`,
        });
      }

      if (product.stock_quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for product: ${product.product_name}`,
        });
      }

      total_amount += item.price * item.quantity;
    }

    // Create sale
    const sale = await Sale.create({
      total_amount,
      payment_method: payment_method || 'cash',
      created_by: req.user.id,
      sale_status: 'completed',
    });

    // Create sale items and decrease stock
    for (let item of items) {
      await SaleItem.create({
        sale_id: sale._id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
      });

      // Decrease product stock
      await Product.findByIdAndUpdate(
        item.product_id,
        { $inc: { stock_quantity: -item.quantity } },
        { new: true }
      );
    }

    const saleWithItems = await Sale.findById(sale._id).populate('created_by');
    const saleItems = await SaleItem.find({ sale_id: sale._id }).populate('product_id');

    res.status(201).json({
      success: true,
      message: 'Sale completed successfully',
      data: {
        ...sale.toObject(),
        items: saleItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/sales
// @access  PRIVATE
exports.getSales = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    let query = {};

    if (startDate && endDate) {
      query.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const sales = await Sale.find(query)
      .populate('created_by', 'name username')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: sales.length,
      data: sales,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/sales/:id
// @access  PRIVATE
exports.getSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('created_by');

    if (!sale) {
      return res.status(404).json({
        success: false,
        message: 'Sale not found',
      });
    }

    const items = await SaleItem.find({ sale_id: sale._id }).populate('product_id');

    res.status(200).json({
      success: true,
      data: {
        ...sale.toObject(),
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};
