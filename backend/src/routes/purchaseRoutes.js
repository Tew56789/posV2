const express = require('express');
const {
  createPurchase,
  getPurchases,
  getPurchase,
} = require('../controllers/purchaseController');
const { protect, authorize } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createPurchaseRules, idParamRule } = require('../validators/transactionValidators');

const router = express.Router();

router.post('/', protect, authorize('admin'), validate(createPurchaseRules), createPurchase);
router.get('/', protect, getPurchases);
router.get('/:id', protect, validate(idParamRule), getPurchase);

module.exports = router;
