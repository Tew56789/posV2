const express = require('express');
const {
  createSale,
  getSales,
  getSale,
  createSaleRefund,
  getSaleRefunds,
} = require('../controllers/saleController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createSaleRules, createSaleRefundRules, idParamRule } = require('../validators/transactionValidators');

const router = express.Router();

router.post('/', protect, validate(createSaleRules), createSale);
router.get('/', protect, getSales);
router.post('/:id/refund', protect, validate(createSaleRefundRules), createSaleRefund);
router.get('/:id/refunds', protect, validate(idParamRule), getSaleRefunds);
router.get('/:id', protect, validate(idParamRule), getSale);

module.exports = router;
