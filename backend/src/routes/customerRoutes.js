const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerByPhone,
  addLoyaltyPoints,
  redeemLoyaltyPoints,
} = require('../controllers/customerController');

router.use(protect);

// All GET, POST routes
router.route('/').get(getCustomers).post(createCustomer);

// Search by phone
router.get('/search/:phone', getCustomerByPhone);

// Single customer routes
router.route('/:id').get(getCustomer).put(updateCustomer).delete(deleteCustomer);

// Loyalty points routes
router.post('/:id/add-points', addLoyaltyPoints);
router.post('/:id/redeem-points', redeemLoyaltyPoints);

module.exports = router;
