const express = require('express');
const router = express.Router();
const {
  getDiscounts,
  getDiscount,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  validateCoupon,
  createCoupon,
  getCoupons,
  getCoupon,
  useCoupon,
} = require('../controllers/discountController');

// Discount routes
router.route('/').get(getDiscounts).post(createDiscount);
router.route('/:id').get(getDiscount).put(updateDiscount).delete(deleteDiscount);

// Coupon routes
router.post('/validate', validateCoupon);
router.route('/coupons').get(getCoupons).post(createCoupon);
router.get('/coupons/:code', getCoupon);
router.post('/coupons/:id/use', useCoupon);

module.exports = router;
