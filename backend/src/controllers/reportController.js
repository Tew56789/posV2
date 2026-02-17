const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');

// @route   GET /api/reports/daily-sales
// @access  PRIVATE
exports.getDailySalesReport = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const sales = await Sale.find({
      createdAt: { $gte: today, $lt: tomorrow },
      sale_status: 'completed',
    }).populate('created_by', 'name');

    let totalAmount = 0;
    let totalItems = 0;

    for (let sale of sales) {
      totalAmount += sale.total_amount;
      const items = await SaleItem.find({ sale_id: sale._id });
      totalItems += items.reduce((sum, item) => sum + item.quantity, 0);
    }

    res.status(200).json({
      success: true,
      data: {
        date: today.toISOString().split('T')[0],
        totalSales: sales.length,
        totalAmount,
        totalItems,
        sales,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/monthly-sales
// @access  PRIVATE
exports.getMonthlySalesReport = async (req, res, next) => {
  try {
    const { month, year } = req.query;

    const currentDate = new Date();
    const parsedMonth = Number(month);
    const reportMonth = Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : currentDate.getMonth() + 1;
    const reportYear = parseInt(year) || currentDate.getFullYear();
    const reportMonthIndex = reportMonth - 1;

    const startDate = new Date(reportYear, reportMonthIndex, 1);
    const endDate = new Date(reportYear, reportMonthIndex + 1, 0);

    const sales = await Sale.find({
      createdAt: { $gte: startDate, $lte: endDate },
      sale_status: 'completed',
    });

    let totalAmount = 0;
    let totalItems = 0;

    for (let sale of sales) {
      totalAmount += sale.total_amount;
      const items = await SaleItem.find({ sale_id: sale._id });
      totalItems += items.reduce((sum, item) => sum + item.quantity, 0);
    }

    res.status(200).json({
      success: true,
      data: {
        month: reportMonth,
        year: reportYear,
        totalSales: sales.length,
        totalAmount,
        totalItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/profit-summary
// @access  PRIVATE
exports.getProfitSummary = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    let saleQuery = { sale_status: 'completed' };
    let purchaseQuery = { purchase_status: 'completed' };

    if (startDate && endDate) {
      saleQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
      purchaseQuery.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const sales = await Sale.find(saleQuery);
    const purchases = await Purchase.find(purchaseQuery);

    let totalRevenue = 0;
    let totalCost = 0;

    for (let sale of sales) {
      totalRevenue += sale.total_amount;
    }

    for (let purchase of purchases) {
      totalCost += purchase.total_cost;
    }

    const profit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(2) : 0;

    res.status(200).json({
      success: true,
      data: {
        period: {
          from: startDate || 'all time',
          to: endDate || 'all time',
        },
        totalRevenue,
        totalCost,
        profit,
        profitMargin: `${profitMargin}%`,
        totalTransactions: sales.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/reports/inventory
// @access  PRIVATE
exports.getInventoryReport = async (req, res, next) => {
  try {
    const products = await Product.find().populate('category_id');

    let totalValue = 0;
    let lowStockProducts = [];

    for (let product of products) {
      const value = product.stock_quantity * product.cost_price;
      totalValue += value;

      if (product.stock_quantity < 10) {
        lowStockProducts.push({
          id: product._id,
          name: product.product_name,
          barcode: product.barcode,
          stock: product.stock_quantity,
        });
      }
    }

    res.status(200).json({
      success: true,
      data: {
        totalProducts: products.length,
        totalValue,
        lowStockProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};
