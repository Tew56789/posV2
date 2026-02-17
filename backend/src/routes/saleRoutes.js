const express = require('express');
const {
  createSale,
  getSales,
  getSale,
} = require('../controllers/saleController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, createSale);
router.get('/', protect, getSales);
router.get('/:id', protect, getSale);

module.exports = router;
