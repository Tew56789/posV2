const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const Purchase = require('../models/Purchase');
const Product = require('../models/Product');
const { createError } = require('../utils/apiError');

const buildDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return null;

  const range = {};
  if (startDate) {
    const parsedStart = new Date(startDate);
    if (Number.isNaN(parsedStart.getTime())) {
      throw createError(400, 'Invalid startDate', 'INVALID_DATE');
    }
    range.$gte = parsedStart;
  }
  if (endDate) {
    const parsedEnd = new Date(endDate);
    if (Number.isNaN(parsedEnd.getTime())) {
      throw createError(400, 'Invalid endDate', 'INVALID_DATE');
    }
    range.$lte = parsedEnd;
  }
  return range;
};

const parseLimit = (value, fallback = 20, max = 100) => {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, max);
};

const getTotalItemsForSales = async (saleIds) => {
  if (!saleIds.length) return 0;

  const aggregates = await SaleItem.aggregate([
    { $match: { sale_id: { $in: saleIds } } },
    {
      $group: {
        _id: null,
        totalItems: { $sum: '$quantity' },
      },
    },
  ]);

  return aggregates[0]?.totalItems || 0;
};

// @route   GET /api/reports/daily-sales
// @access  PRIVATE
exports.getDailySalesReport = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const query = {
      createdAt: { $gte: today, $lt: tomorrow },
      sale_status: 'completed',
    };

    const sales = await Sale.find(query)
      .populate('created_by', 'name')
      .sort({ createdAt: -1 })
      .lean();

    const totalAmount = sales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
    const saleIds = sales.map((sale) => sale._id);
    const totalItems = await getTotalItemsForSales(saleIds);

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
    const reportMonth =
      Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
        ? parsedMonth
        : currentDate.getMonth() + 1;
    const reportYear = Number.parseInt(year, 10) || currentDate.getFullYear();
    const reportMonthIndex = reportMonth - 1;

    const startDate = new Date(reportYear, reportMonthIndex, 1);
    const endDate = new Date(reportYear, reportMonthIndex + 1, 1);

    const sales = await Sale.find({
      createdAt: { $gte: startDate, $lt: endDate },
      sale_status: 'completed',
    })
      .select('_id total_amount')
      .lean();

    const totalAmount = sales.reduce((sum, sale) => sum + (sale.total_amount || 0), 0);
    const saleIds = sales.map((sale) => sale._id);
    const totalItems = await getTotalItemsForSales(saleIds);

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
    const dateRange = buildDateRange(startDate, endDate);

    const saleMatch = { sale_status: 'completed' };
    const purchaseMatch = { purchase_status: 'completed' };
    if (dateRange) {
      saleMatch.createdAt = dateRange;
      purchaseMatch.createdAt = dateRange;
    }

    const [saleAgg, purchaseAgg] = await Promise.all([
      Sale.aggregate([
        { $match: saleMatch },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$total_amount' },
            totalTransactions: { $sum: 1 },
          },
        },
      ]),
      Purchase.aggregate([
        { $match: purchaseMatch },
        {
          $group: {
            _id: null,
            totalCost: { $sum: '$total_cost' },
          },
        },
      ]),
    ]);

    const totalRevenue = saleAgg[0]?.totalRevenue || 0;
    const totalCost = purchaseAgg[0]?.totalCost || 0;
    const totalTransactions = saleAgg[0]?.totalTransactions || 0;

    const profit = totalRevenue - totalCost;
    const profitMargin = totalRevenue > 0 ? Number(((profit / totalRevenue) * 100).toFixed(2)) : 0;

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
        totalTransactions,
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
    const lowStockThreshold = parseLimit(req.query.lowStockThreshold, 10, 1000);
    const lowStockLimit = parseLimit(req.query.lowStockLimit, 20, 200);

    const [summaryAgg, lowStockProducts] = await Promise.all([
      Product.aggregate([
        {
          $group: {
            _id: null,
            totalProducts: { $sum: 1 },
            totalValue: { $sum: { $multiply: ['$stock_quantity', '$cost_price'] } },
          },
        },
      ]),
      Product.find({ stock_quantity: { $lt: lowStockThreshold } })
        .select('product_name barcode stock_quantity')
        .sort({ stock_quantity: 1 })
        .limit(lowStockLimit)
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalProducts: summaryAgg[0]?.totalProducts || 0,
        totalValue: summaryAgg[0]?.totalValue || 0,
        lowStockProducts: lowStockProducts.map((p) => ({
          id: p._id,
          name: p.product_name,
          barcode: p.barcode,
          stock: p.stock_quantity,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};
