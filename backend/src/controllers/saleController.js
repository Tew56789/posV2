const Sale = require('../models/Sale');
const SaleItem = require('../models/SaleItem');
const SaleReturn = require('../models/SaleReturn');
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
    const returns = await SaleReturn.find({ sale_id: sale._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        ...sale.toObject(),
        items,
        returns,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   POST /api/sales/:id/refund
// @access  PRIVATE
exports.createSaleRefund = async (req, res, next) => {
  try {
    const saleId = req.params.id;
    const payloadItems = Array.isArray(req.body.items) ? req.body.items : [];
    const reason = req.body.reason || '';
    const notes = req.body.notes || '';
    const refundMethod = req.body.refund_method || 'cash';

    const { saleReturn, updatedSale } = await runInTransaction(async (session) => {
      let saleQuery = Sale.findById(saleId);
      if (session) saleQuery = saleQuery.session(session);
      const sale = await saleQuery;

      if (!sale) {
        throw createError(404, 'Sale not found', 'SALE_NOT_FOUND');
      }
      if (sale.sale_status === 'cancelled') {
        throw createError(400, 'Cannot refund a cancelled sale', 'INVALID_SALE_STATUS');
      }

      let saleItemsQuery = SaleItem.find({ sale_id: sale._id });
      if (session) saleItemsQuery = saleItemsQuery.session(session);
      const saleItems = await saleItemsQuery;

      if (!saleItems.length) {
        throw createError(400, 'No sale items found for this sale', 'SALE_ITEMS_NOT_FOUND');
      }

      const saleItemMap = new Map(saleItems.map((item) => [String(item._id), item]));
      const returnLines = [];

      if (payloadItems.length > 0) {
        for (const raw of payloadItems) {
          const saleItemId = String(raw.sale_item_id);
          const line = saleItemMap.get(saleItemId);
          if (!line) {
            throw createError(404, `Sale item ${saleItemId} not found`, 'SALE_ITEM_NOT_FOUND');
          }

          const requestedQty = Number(raw.quantity);
          if (!Number.isFinite(requestedQty) || requestedQty <= 0) {
            throw createError(400, 'Return quantity must be greater than 0', 'INVALID_QUANTITY');
          }

          const availableQty = Number(line.quantity) - Number(line.returned_quantity || 0);
          if (requestedQty > availableQty) {
            throw createError(
              400,
              `Return quantity exceeds remaining quantity for sale item ${saleItemId}`,
              'RETURN_QUANTITY_EXCEEDED',
              { saleItemId, availableQty, requestedQty }
            );
          }

          returnLines.push({ saleItem: line, quantity: requestedQty });
        }
      } else {
        for (const item of saleItems) {
          const remaining = Number(item.quantity) - Number(item.returned_quantity || 0);
          if (remaining > 0) {
            returnLines.push({ saleItem: item, quantity: remaining });
          }
        }
      }

      if (!returnLines.length) {
        throw createError(400, 'No returnable quantity found for this sale', 'NO_RETURNABLE_ITEMS');
      }

      let refundAmount = 0;
      const returnItemsPayload = [];
      for (const line of returnLines) {
        const { saleItem, quantity } = line;
        const lineTotal = Number(saleItem.price) * quantity;
        refundAmount += lineTotal;

        await applyStockDelta({
          productId: saleItem.product_id,
          delta: quantity,
          session,
        });

        saleItem.returned_quantity = Number(saleItem.returned_quantity || 0) + quantity;
        await saleItem.save(session ? { session } : {});

        returnItemsPayload.push({
          sale_item_id: saleItem._id,
          product_id: saleItem.product_id,
          quantity,
          price: saleItem.price,
          line_total: lineTotal,
        });
      }

      const createdReturns = await SaleReturn.create(
        [
          {
            sale_id: sale._id,
            items: returnItemsPayload,
            refund_amount: refundAmount,
            reason,
            notes,
            refund_method: refundMethod,
            refunded_by: req.user.id,
          },
        ],
        session ? { session } : {}
      );
      const saleReturn = createdReturns[0];

      sale.refunded_amount = Number(sale.refunded_amount || 0) + refundAmount;
      const fullyReturned = saleItems.every(
        (item) => Number(item.returned_quantity || 0) >= Number(item.quantity)
      );

      if (fullyReturned || sale.refunded_amount >= sale.total_amount) {
        sale.sale_status = 'returned';
      } else {
        sale.sale_status = 'partial_returned';
      }
      await sale.save(session ? { session } : {});

      return { saleReturn, updatedSale: sale };
    });

    res.status(201).json({
      success: true,
      message: 'Sale refund created successfully',
      data: {
        refund: saleReturn,
        sale: updatedSale,
      },
    });

    await recordAudit(req, {
      action: 'sale.refund.create',
      entityType: 'sale_return',
      entityId: saleReturn._id,
      metadata: {
        saleId,
        refundAmount: saleReturn.refund_amount,
        itemCount: saleReturn.items.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/sales/:id/refunds
// @access  PRIVATE
exports.getSaleRefunds = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id).select('_id');
    if (!sale) {
      throw createError(404, 'Sale not found', 'SALE_NOT_FOUND');
    }

    const refunds = await SaleReturn.find({ sale_id: sale._id })
      .populate('refunded_by', 'name username')
      .populate('items.product_id')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: refunds.length,
      data: refunds,
    });
  } catch (error) {
    next(error);
  }
};
