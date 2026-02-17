const Product = require('../models/Product');
const { createError } = require('./apiError');

const getProductsMap = async (productIds, session) => {
  const uniqueIds = [...new Set(productIds.map((id) => String(id)))];
  let query = Product.find({ _id: { $in: uniqueIds } });
  if (session) query = query.session(session);
  const products = await query;
  const map = new Map(products.map((p) => [String(p._id), p]));
  return { map, uniqueIds };
};

const applyStockDelta = async ({ productId, delta, session }) => {
  const normalizedDelta = Number(delta);
  if (!Number.isFinite(normalizedDelta) || normalizedDelta === 0) {
    throw createError(400, 'Stock delta must be a non-zero number', 'INVALID_STOCK_DELTA');
  }

  const query = { _id: productId };
  if (normalizedDelta < 0) {
    query.stock_quantity = { $gte: Math.abs(normalizedDelta) };
  }

  const updated = await Product.findOneAndUpdate(
    query,
    { $inc: { stock_quantity: normalizedDelta } },
    { new: true, ...(session ? { session } : {}) }
  );

  if (!updated) {
    throw createError(409, 'Insufficient stock for operation', 'INSUFFICIENT_STOCK');
  }

  const previousQuantity = updated.stock_quantity - normalizedDelta;
  return {
    product: updated,
    previousQuantity,
    newQuantity: updated.stock_quantity,
  };
};

module.exports = {
  getProductsMap,
  applyStockDelta,
};
