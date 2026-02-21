const { body, param } = require('express-validator');

const paymentMethods = ['cash', 'card', 'bank_transfer', 'cheque'];
const refundMethods = ['cash', 'card', 'bank_transfer', 'cheque', 'store_credit'];
const transferStatuses = ['pending', 'in_transit', 'completed', 'cancelled'];
const transferReasons = ['rebalance', 'store_opening', 'store_closing', 'seasonal', 'customer_request', 'other'];
const adjustmentTypes = ['increase', 'decrease', 'physical_count'];
const adjustmentReasons = ['damaged', 'loss', 'return', 'expired', 'physical_inventory', 'manual_adjustment', 'correction'];

const idParamRule = [param('id').isMongoId().withMessage('Invalid ID')];

const createSaleRules = [
  body('items').isArray({ min: 1 }).withMessage('Please provide at least one sale item'),
  body('items.*.product_id').isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity').isFloat({ gt: 0 }).withMessage('Item quantity must be greater than 0'),
  body('items.*.price').isFloat({ gte: 0 }).withMessage('Item price must be 0 or greater'),
  body('payment_method').optional().isIn(paymentMethods).withMessage('Invalid payment method'),
];

const createSaleRefundRules = [
  ...idParamRule,
  body('items').optional().isArray({ min: 1 }).withMessage('Please provide at least one return item'),
  body('items.*.sale_item_id').optional().isMongoId().withMessage('Invalid sale item ID'),
  body('items.*.quantity').optional().isFloat({ gt: 0 }).withMessage('Return quantity must be greater than 0'),
  body('refund_method').optional().isIn(refundMethods).withMessage('Invalid refund method'),
  body('reason').optional().isString().isLength({ max: 1000 }).withMessage('Reason is too long'),
  body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Notes is too long'),
];

const createPurchaseRules = [
  body('supplier_id').isMongoId().withMessage('Invalid supplier ID'),
  body('items').isArray({ min: 1 }).withMessage('Please provide at least one purchase item'),
  body('items.*.product_id').isMongoId().withMessage('Invalid product ID'),
  body('items.*.quantity').isFloat({ gt: 0 }).withMessage('Item quantity must be greater than 0'),
  body('items.*.cost_price').isFloat({ gte: 0 }).withMessage('Cost price must be 0 or greater'),
];

const createTransferRules = [
  body('product_id').isMongoId().withMessage('Invalid product ID'),
  body('from_location').trim().notEmpty().withMessage('From location is required'),
  body('to_location')
    .trim()
    .notEmpty()
    .withMessage('To location is required')
    .custom((value, { req }) => value !== req.body.from_location)
    .withMessage('From and to location must be different'),
  body('quantity').isFloat({ gt: 0 }).withMessage('Transfer quantity must be greater than 0'),
  body('transfer_reason').optional().isIn(transferReasons).withMessage('Invalid transfer reason'),
  body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Notes is too long'),
];

const updateTransferRules = [
  ...idParamRule,
  body('product_id').optional().isMongoId().withMessage('Invalid product ID'),
  body('from_location').optional().trim().notEmpty().withMessage('From location cannot be empty'),
  body('to_location').optional().trim().notEmpty().withMessage('To location cannot be empty'),
  body('quantity').optional().isFloat({ gt: 0 }).withMessage('Transfer quantity must be greater than 0'),
  body('transfer_reason').optional().isIn(transferReasons).withMessage('Invalid transfer reason'),
  body('notes').optional().isString().isLength({ max: 1000 }).withMessage('Notes is too long'),
];

const updateTransferStatusRules = [
  ...idParamRule,
  body('new_status').isIn(transferStatuses).withMessage('Invalid transfer status'),
];

const createAdjustmentRules = [
  body('product_id').isMongoId().withMessage('Invalid product ID'),
  body('adjustment_type').isIn(adjustmentTypes).withMessage('Invalid adjustment type'),
  body('quantity_changed').isFloat({ gt: 0 }).withMessage('Quantity must be greater than 0'),
  body('reason').isIn(adjustmentReasons).withMessage('Invalid adjustment reason'),
  body('description').optional().isString().isLength({ max: 1000 }).withMessage('Description is too long'),
];

const updateAdjustmentRules = [
  ...idParamRule,
  body('product_id').optional().isMongoId().withMessage('Invalid product ID'),
  body('adjustment_type').optional().isIn(adjustmentTypes).withMessage('Invalid adjustment type'),
  body('quantity_changed').optional().isFloat({ gt: 0 }).withMessage('Quantity must be greater than 0'),
  body('reason').optional().isIn(adjustmentReasons).withMessage('Invalid adjustment reason'),
  body('description').optional().isString().isLength({ max: 1000 }).withMessage('Description is too long'),
];

module.exports = {
  idParamRule,
  createSaleRules,
  createSaleRefundRules,
  createPurchaseRules,
  createTransferRules,
  updateTransferRules,
  updateTransferStatusRules,
  createAdjustmentRules,
  updateAdjustmentRules,
};
