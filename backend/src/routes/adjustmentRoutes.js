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

// All routes require authentication
router.use(protect);

// Stock Adjustment routes
router.get('/', getStockAdjustments);
router.post('/', authorize('admin'), createStockAdjustment);
router.get('/:id', getStockAdjustment);
router.put('/:id', authorize('admin'), updateStockAdjustment);
router.delete('/:id', authorize('admin'), deleteStockAdjustment);
router.get('/product/:product_id', getProductAdjustmentHistory);
router.get('/stats/:period', getAdjustmentStats);

module.exports = router;
