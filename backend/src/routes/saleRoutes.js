const express = require('express');
const {
  createSale,
  getSales,
  getSale,
} = require('../controllers/saleController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createSaleRules, idParamRule } = require('../validators/transactionValidators');

const router = express.Router();

router.post('/', protect, validate(createSaleRules), createSale);
router.get('/', protect, getSales);
router.get('/:id', protect, validate(idParamRule), getSale);

module.exports = router;
