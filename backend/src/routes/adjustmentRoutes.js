const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStockAdjustments,
  createStockAdjustment,
  getStockAdjustment,
  updateStockAdjustment,
  deleteStockAdjustment,
  getProductAdjustmentHistory,
  getAdjustmentStats,
} = require('../controllers/adjustmentController');
const { validate } = require('../middleware/validate');
const {
  idParamRule,
  createAdjustmentRules,
  updateAdjustmentRules,
} = require('../validators/transactionValidators');

// All routes require authentication
router.use(protect);

// Stock Adjustment routes
router.get('/', getStockAdjustments);
router.post('/', authorize('admin'), validate(createAdjustmentRules), createStockAdjustment);
router.get('/:id', validate(idParamRule), getStockAdjustment);
router.put('/:id', authorize('admin'), validate(updateAdjustmentRules), updateStockAdjustment);
router.delete('/:id', authorize('admin'), validate(idParamRule), deleteStockAdjustment);
router.get('/product/:product_id', getProductAdjustmentHistory);
router.get('/stats/:period', getAdjustmentStats);

module.exports = router;
