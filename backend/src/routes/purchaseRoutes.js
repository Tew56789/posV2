const express = require('express');
const {
  createPurchase,
  getPurchases,
  getPurchase,
} = require('../controllers/purchaseController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('admin'), createPurchase);
router.get('/', protect, getPurchases);
router.get('/:id', protect, getPurchase);

module.exports = router;
