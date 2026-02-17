const express = require('express');
const router = express.Router();
const {
  getReceipts,
  getReceipt,
  createReceipt,
  updateReceipt,
  deleteReceipt,
  printReceipt,
  reprintReceipt,
  getReceiptStats,
} = require('../controllers/receiptController');

// Receipt routes
router.route('/').get(getReceipts).post(createReceipt);
router.route('/:id').get(getReceipt).put(updateReceipt).delete(deleteReceipt);

// Print routes
router.post('/:id/print', printReceipt);
router.post('/:id/reprint', reprintReceipt);

// Stats route
router.get('/stats/:monthly', getReceiptStats);

module.exports = router;
