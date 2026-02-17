const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const { createError } = require('../utils/apiError');
const { applyStockDelta, getProductsMap } = require('../utils/stock');
const { runInTransaction } = require('../utils/transaction');
const { recordAudit } = require('../utils/audit');

// @route   POST /api/sales
// @access  PRIVATE
exports.createSale = async (req, res, next) => {
  try {
    const { sale, persistedItems } = await runInTransaction(async (session) => {
      const { items, payment_method } = req.body;

      const productIds = items.map((item) => item.product_id);
      const { map: productMap, uniqueIds } = await getProductsMap(productIds, session);
      if (productMap.size !== uniqueIds.length) {
        throw createError(404, 'One or more products were not found', 'PRODUCT_NOT_FOUND');
      }

      let totalAmount = 0;
      const saleItemsPayload = [];

      for (const rawItem of items) {
        const quantity = Number(rawItem.quantity);
        const price = Number(rawItem.price);
        const productId = String(rawItem.product_id);
        const product = productMap.get(productId);

        if (!product) {
          throw createError(404, `Product ${productId} not found`, 'PRODUCT_NOT_FOUND');
        }

        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw createError(400, 'Item quantity must be greater than 0', 'INVALID_QUANTITY');
        }

        if (!Number.isFinite(price) || price < 0) {
          throw createError(400, 'Item price must be 0 or greater', 'INVALID_PRICE');
        }

        await applyStockDelta({
          productId,
          delta: -quantity,
          session,
        });

        totalAmount += price * quantity;
        saleItemsPayload.push({
          product_id: rawItem.product_id,
          quantity,
          price,
        });
      }

      const createdSales = await Sale.create(
        [
          {
            total_amount: totalAmount,
            payment_method: payment_method || 'cash',
            created_by: req.user.id,
            sale_status: 'completed',
          },
        ],
        session ? { session } : {}
      );
      const sale = createdSales[0];

      const saleItems = saleItemsPayload.map((item) => ({
        sale_id: sale._id,
        ...item,
      }));

      await SaleItem.insertMany(saleItems, session ? { session } : {});
      const persistedItems = await SaleItem.find({ sale_id: sale._id }).populate('product_id');
      return { sale, persistedItems };
    });

    res.status(201).json({
      success: true,
      message: 'Sale completed successfully',
      data: {
        ...sale.toObject(),
        items: persistedItems,
      },
    });

    await recordAudit(req, {
      action: 'sale.create',
      entityType: 'sale',
      entityId: sale._id,
      metadata: {
        totalAmount: sale.total_amount,
        itemCount: persistedItems.length,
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
    const query = {};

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
      throw createError(404, 'Sale not found', 'SALE_NOT_FOUND');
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
