const Purchase = require('../models/Purchase');
const PurchaseItem = require('../models/PurchaseItem');
const Supplier = require('../models/Supplier');
const { createError } = require('../utils/apiError');
const { applyStockDelta, getProductsMap } = require('../utils/stock');
const { runInTransaction } = require('../utils/transaction');
const { recordAudit } = require('../utils/audit');

// @route   POST /api/purchases
// @access  PRIVATE/ADMIN
exports.createPurchase = async (req, res, next) => {
  try {
    const { purchase, persistedItems } = await runInTransaction(async (session) => {
      const { supplier_id, items } = req.body;

      let supplierQuery = Supplier.findById(supplier_id);
      if (session) supplierQuery = supplierQuery.session(session);
      const supplier = await supplierQuery;
      if (!supplier) {
        throw createError(404, 'Supplier not found', 'SUPPLIER_NOT_FOUND');
      }

      const productIds = items.map((item) => item.product_id);
      const { map: productMap, uniqueIds } = await getProductsMap(productIds, session);
      if (productMap.size !== uniqueIds.length) {
        throw createError(404, 'One or more products were not found', 'PRODUCT_NOT_FOUND');
      }

      let totalCost = 0;
      const purchaseItemsPayload = [];

      for (const rawItem of items) {
        const quantity = Number(rawItem.quantity);
        const costPrice = Number(rawItem.cost_price);
        const productId = String(rawItem.product_id);

        if (!productMap.get(productId)) {
          throw createError(404, `Product ${productId} not found`, 'PRODUCT_NOT_FOUND');
        }

        if (!Number.isFinite(quantity) || quantity <= 0) {
          throw createError(400, 'Item quantity must be greater than 0', 'INVALID_QUANTITY');
        }

        if (!Number.isFinite(costPrice) || costPrice < 0) {
          throw createError(400, 'Cost price must be 0 or greater', 'INVALID_COST_PRICE');
        }

        await applyStockDelta({
          productId,
          delta: quantity,
          session,
        });

        totalCost += costPrice * quantity;
        purchaseItemsPayload.push({
          product_id: rawItem.product_id,
          quantity,
          cost_price: costPrice,
        });
      }

      const createdPurchases = await Purchase.create(
        [
          {
            supplier_id,
            total_cost: totalCost,
            created_by: req.user.id,
            purchase_status: 'completed',
          },
        ],
        session ? { session } : {}
      );
      const purchase = createdPurchases[0];

      const purchaseItems = purchaseItemsPayload.map((item) => ({
        purchase_id: purchase._id,
        ...item,
      }));

      await PurchaseItem.insertMany(purchaseItems, session ? { session } : {});
      const persistedItems = await PurchaseItem.find({ purchase_id: purchase._id }).populate('product_id');
      return { purchase, persistedItems };
    });

    res.status(201).json({
      success: true,
      message: 'Purchase created successfully',
      data: {
        ...purchase.toObject(),
        items: persistedItems,
      },
    });

    await recordAudit(req, {
      action: 'purchase.create',
      entityType: 'purchase',
      entityId: purchase._id,
      metadata: {
        supplierId: purchase.supplier_id,
        totalCost: purchase.total_cost,
        itemCount: persistedItems.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/purchases
// @access  PRIVATE
exports.getPurchases = async (req, res, next) => {
  try {
    const purchases = await Purchase.find()
      .populate('supplier_id')
      .populate('created_by', 'name username')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: purchases.length,
      data: purchases,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/purchases/:id
// @access  PRIVATE
exports.getPurchase = async (req, res, next) => {
  try {
    const purchase = await Purchase.findById(req.params.id)
      .populate('supplier_id')
      .populate('created_by');

    if (!purchase) {
      throw createError(404, 'Purchase not found', 'PURCHASE_NOT_FOUND');
    }

    const items = await PurchaseItem.find({ purchase_id: purchase._id }).populate('product_id');

    res.status(200).json({
      success: true,
      data: {
        ...purchase.toObject(),
        items,
      },
    });
  } catch (error) {
    next(error);
  }
};
