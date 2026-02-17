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
const { validate } = require('../middleware/validate');
const {
  idParamRule,
  createTransferRules,
  updateTransferRules,
  updateTransferStatusRules,
} = require('../validators/transactionValidators');

// All routes require authentication
router.use(protect);

// Stock Transfer routes
router.get('/', getStockTransfers);
router.post('/', authorize('admin'), validate(createTransferRules), createStockTransfer);
router.get('/pending', getPendingTransfers);
router.get('/:id', validate(idParamRule), getStockTransfer);
router.put('/:id', authorize('admin'), validate(updateTransferRules), updateStockTransfer);
router.delete('/:id', authorize('admin'), validate(idParamRule), deleteStockTransfer);
router.put('/:id/status', authorize('admin'), validate(updateTransferStatusRules), updateTransferStatus);
router.post('/:id/cancel', authorize('admin'), validate(idParamRule), cancelStockTransfer);

module.exports = router;
