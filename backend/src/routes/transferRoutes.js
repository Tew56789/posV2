const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getStockTransfers,
  createStockTransfer,
  getPendingTransfers,
  getStockTransfer,
  updateStockTransfer,
  deleteStockTransfer,
  updateTransferStatus,
  cancelStockTransfer,
} = require('../controllers/transferController');

// All routes require authentication
router.use(protect);

// Stock Transfer routes
router.get('/', getStockTransfers);
router.post('/', authorize('admin'), createStockTransfer);
router.get('/pending', getPendingTransfers);
router.get('/:id', getStockTransfer);
router.put('/:id', authorize('admin'), updateStockTransfer);
router.delete('/:id', authorize('admin'), deleteStockTransfer);
router.put('/:id/status', authorize('admin'), updateTransferStatus);
router.post('/:id/cancel', authorize('admin'), cancelStockTransfer);

module.exports = router;
