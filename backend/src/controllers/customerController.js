const Customer = require('../models/Customer');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');

// @desc    Get all customers
// @route   GET /api/customers
// @access  Private
exports.getCustomers = async (req, res) => {
  try {
    const { search, status } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { customer_name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) {
      query.member_status = status;
    }

    const customers = await Customer.find(query).sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      data: customers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    // Get loyalty transactions
    const transactions = await LoyaltyTransaction.find({
      customer_id: req.params.id,
    }).sort({ created_at: -1 });

    res.status(200).json({
      success: true,
      data: {
        customer,
        transactions,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Create customer
// @route   POST /api/customers
// @access  Private
exports.createCustomer = async (req, res) => {
  try {
    const { customer_name, phone, email, address, birthday, member_status } = req.body;

    // Check if customer with phone already exists
    const existingCustomer = await Customer.findOne({ phone });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        error: 'Customer with this phone already exists',
      });
    }

    const customer = await Customer.create({
      customer_name,
      phone,
      email: email || '',
      address: address || '',
      birthday: birthday || null,
      member_status: member_status || 'regular',
    });

    res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = async (req, res) => {
  try {
    const { customer_name, phone, email, address, birthday, member_status, is_active } = req.body;

    if (phone) {
      const existingCustomer = await Customer.findOne({
        phone,
        _id: { $ne: req.params.id },
      });
      if (existingCustomer) {
        return res.status(400).json({
          success: false,
          error: 'Customer with this phone already exists',
        });
      }
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      {
        customer_name,
        phone,
        email,
        address,
        birthday,
        member_status,
        is_active,
      },
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndDelete(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Get customer by phone
// @route   GET /api/customers/search/:phone
// @access  Private
exports.getCustomerByPhone = async (req, res) => {
  try {
    const customer = await Customer.findOne({ phone: req.params.phone });

    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Add loyalty points
// @route   POST /api/customers/:id/add-points
// @access  Private
exports.addLoyaltyPoints = async (req, res) => {
  try {
    const { points, description, sale_id } = req.body;

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    // Add points to customer
    customer.loyalty_points += points;
    await customer.save();

    // Create loyalty transaction record
    await LoyaltyTransaction.create({
      customer_id: req.params.id,
      points_earned: points,
      points_used: 0,
      transaction_type: 'purchase',
      related_sale_id: sale_id || null,
      description: description || 'Points earned from purchase',
      points_balance: customer.loyalty_points,
    });

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

// @desc    Redeem loyalty points
// @route   POST /api/customers/:id/redeem-points
// @access  Private
exports.redeemLoyaltyPoints = async (req, res) => {
  try {
    const { points, description, sale_id } = req.body;

    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    if (customer.loyalty_points < points) {
      return res.status(400).json({
        success: false,
        error: 'Insufficient loyalty points',
      });
    }

    // Deduct points from customer
    customer.loyalty_points -= points;
    await customer.save();

    // Create loyalty transaction record
    await LoyaltyTransaction.create({
      customer_id: req.params.id,
      points_earned: 0,
      points_used: points,
      transaction_type: 'redemption',
      related_sale_id: sale_id || null,
      description: description || 'Points redeemed',
      points_balance: customer.loyalty_points,
    });

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};
