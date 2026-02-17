const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStockAlerts,
  createStockAlert,
  updateStockAlert,
  deleteStockAlert,
  getLowStockProducts,
  checkAlertStatus,
} = require('../controllers/inventoryController');

// All routes require authentication
router.use(protect);

// Stock Alert routes
router.get('/', getStockAlerts);
router.post('/', authorize('admin'), createStockAlert);
router.put('/:id', authorize('admin'), updateStockAlert);
router.delete('/:id', authorize('admin'), deleteStockAlert);
router.get('/low-stock', getLowStockProducts);
router.post('/check/:product_id', checkAlertStatus);

module.exports = router;
