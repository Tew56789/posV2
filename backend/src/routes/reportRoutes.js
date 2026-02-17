const express = require('express');
const {
  getDailySalesReport,
  getMonthlySalesReport,
  getProfitSummary,
  getInventoryReport,
} = require('../controllers/reportController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/daily-sales', protect, getDailySalesReport);
router.get('/monthly-sales', protect, getMonthlySalesReport);
router.get('/profit-summary', protect, getProfitSummary);
router.get('/inventory', protect, getInventoryReport);

module.exports = router;
