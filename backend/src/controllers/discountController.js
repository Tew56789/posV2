const Discount = require('../models/Discount');
const Coupon = require('../models/Coupon');
const Customer = require('../models/Customer');

// @desc    Get all discounts
// @route   GET /api/discounts
// @access  Private
exports.getDiscounts = async (req, res) => {
  try {
    const { active } = req.query;
    let query = {};

    if (active === 'true') {
      query.is_active = true;
      query.start_date = { $lte: new Date() };
      query.end_date = { $gte: new Date() };
    }

    const discounts = await Discount.find(query)
      .populate('applicable_products')
      .populate('applicable_categories')
      .sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: discounts.length,
      data: discounts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single discount
// @route   GET /api/discounts/:id
// @access  Private
exports.getDiscount = async (req, res) => {
  try {
    const discount = await Discount.findById(req.params.id)
      .populate('applicable_products')
      .populate('applicable_categories');

    if (!discount) {
      return res.status(404).json({
        success: false,
        error: 'Discount not found',
      });
    }

    res.status(200).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create discount
// @route   POST /api/discounts
// @access  Private
exports.createDiscount = async (req, res) => {
  try {
    const {
      discount_name,
      discount_type,
      discount_value,
      min_amount,
      applicable_products,
      applicable_categories,
      start_date,
      end_date,
      description,
    } = req.body;

    const discount = await Discount.create({
      discount_name,
      discount_type,
      discount_value,
      min_amount: min_amount || 0,
      applicable_products: applicable_products || [],
      applicable_categories: applicable_categories || [],
      start_date,
      end_date,
      description: description || '',
    });

    res.status(201).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update discount
// @route   PUT /api/discounts/:id
// @access  Private
exports.updateDiscount = async (req, res) => {
  try {
    const discount = await Discount.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!discount) {
      return res.status(404).json({
        success: false,
        error: 'Discount not found',
      });
    }

    res.status(200).json({
      success: true,
      data: discount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete discount
// @route   DELETE /api/discounts/:id
// @access  Private
exports.deleteDiscount = async (req, res) => {
  try {
    const discount = await Discount.findByIdAndDelete(req.params.id);

    if (!discount) {
      return res.status(404).json({
        success: false,
        error: 'Discount not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Discount deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Validate and apply coupon
// @route   POST /api/coupons/validate
// @access  Private
exports.validateCoupon = async (req, res) => {
  try {
    const { coupon_code, customer_id, cart_total } = req.body;

    const coupon = await Coupon.findOne({ coupon_code: coupon_code.toUpperCase() })
      .populate('discount_id');

    if (!coupon) {
      return res.status(404).json({
        success: false,
        error: 'Coupon not found',
      });
    }

    const now = new Date();

    // Check if coupon is active
    if (!coupon.is_active) {
      return res.status(400).json({
        success: false,
        error: 'Coupon is not active',
      });
    }

    // Check if coupon is within valid date range
    if (now < coupon.valid_from || now > coupon.valid_to) {
      return res.status(400).json({
        success: false,
        error: 'Coupon is not valid for this period',
      });
    }

    // Check if coupon has reached max uses
    if (coupon.current_uses >= coupon.max_uses) {
      return res.status(400).json({
        success: false,
        error: 'Coupon has reached maximum usage limit',
      });
    }

    // Check minimum amount
    const discount = coupon.discount_id;
    if (cart_total < discount.min_amount) {
      return res.status(400).json({
        success: false,
        error: `Minimum purchase amount is ${discount.min_amount}`,
      });
    }

    // Calculate discount amount
    let discountAmount = 0;
    if (discount.discount_type === 'fixed') {
      discountAmount = discount.discount_value;
    } else if (discount.discount_type === 'percentage') {
      discountAmount = (cart_total * discount.discount_value) / 100;
    }

    res.status(200).json({
      success: true,
      data: {
        coupon_id: coupon._id,
        discount_id: discount._id,
        discount_amount: discountAmount,
        discount_type: discount.discount_type,
        cart_total,
        final_total: cart_total - discountAmount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create coupon
// @route   POST /api/coupons
// @access  Private
exports.createCoupon = async (req, res) => {
  try {
    const { coupon_code, discount_id, coupon_type, max_uses, valid_from, valid_to } = req.body;

    const coupon = await Coupon.create({
      coupon_code: coupon_code.toUpperCase(),
      discount_id,
      coupon_type: coupon_type || 'one_time',
      max_uses: max_uses || 1,
      valid_from,
      valid_to,
      is_active: true,
    });

    res.status(201).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Private
exports.getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find()
      .populate('discount_id')
      .sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: coupons.length,
      data: coupons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single coupon
// @route   GET /api/coupons/:code
// @access  Private
exports.getCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findOne({ coupon_code: req.params.code.toUpperCase() })
      .populate('discount_id');

    if (!coupon) {
      return res.status(404).json({
        success: false,
        error: 'Coupon not found',
      });
    }

    res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Mark coupon as used
// @route   POST /api/coupons/:id/use
// @access  Private
exports.useCoupon = async (req, res) => {
  try {
    const { customer_id, sale_id } = req.body;

    const coupon = await Coupon.findByIdAndUpdate(
      req.params.id,
      {
        $inc: { current_uses: 1 },
        $push: {
          used_by: {
            customer_id,
            sale_id,
            used_date: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!coupon) {
      return res.status(404).json({
        success: false,
        error: 'Coupon not found',
      });
    }

    res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
