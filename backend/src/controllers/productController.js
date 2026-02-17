const Product = require('../models/Product');
const Category = require('../models/Category');
const fs = require('fs');
const path = require('path');

// @route   POST /api/products
// @access  PRIVATE/ADMIN
exports.createProduct = async (req, res, next) => {
  try {
    const { product_name, barcode, category_id, cost_price, selling_price, stock_quantity, unit } = req.body;

    // Validation
    if (!product_name || !barcode || !category_id || cost_price === undefined || selling_price === undefined) {
      // Delete uploaded file if validation fails
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Failed to delete file:', err);
        });
      }
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if category exists
    const category = await Category.findById(category_id);
    if (!category) {
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Failed to delete file:', err);
        });
      }
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    const productData = {
      product_name,
      barcode,
      category_id,
      cost_price,
      selling_price,
      stock_quantity: stock_quantity || 0,
      unit: unit || 'pcs',
    };

    // Add image data if file uploaded
    if (req.file) {
      productData.image_url = `/uploads/products/${req.file.filename}`;
      productData.image_filename = req.file.filename;
    }

    const product = await Product.create(productData);

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    // Delete uploaded file if creation fails
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Failed to delete file:', err);
      });
    }
    next(error);
  }
};

// @route   GET /api/products
// @access  PRIVATE
exports.getProducts = async (req, res, next) => {
  try {
    const { category_id, search } = req.query;

    let query = {};

    if (category_id) {
      query.category_id = category_id;
    }

    if (search) {
      query.$or = [
        { product_name: { $regex: search, $options: 'i' } },
        { barcode: { $regex: search, $options: 'i' } },
      ];
    }

    const products = await Product.find(query).populate('category_id');

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/:id
// @access  PRIVATE
exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category_id');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

// @route   PUT /api/products/:id
// @access  PRIVATE/ADMIN
exports.updateProduct = async (req, res, next) => {
  try {
    let product = await Product.findById(req.params.id);

    if (!product) {
      if (req.file) {
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Failed to delete file:', err);
        });
      }
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Prevent stock update through this endpoint
    const { stock_quantity, ...updateData } = req.body;

    // If new image is uploaded, delete old image
    if (req.file) {
      if (product.image_filename) {
        const oldImagePath = path.join(__dirname, '../../uploads/products', product.image_filename);
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error('Failed to delete old image:', err);
        });
      }
      updateData.image_url = `/uploads/products/${req.file.filename}`;
      updateData.image_filename = req.file.filename;
    }

    product = await Product.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Failed to delete file:', err);
      });
    }
    next(error);
  }
};

// @route   DELETE /api/products/:id
// @access  PRIVATE/ADMIN
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Delete image file if it exists
    if (product.image_filename) {
      const imagePath = path.join(__dirname, '../../uploads/products', product.image_filename);
      fs.unlink(imagePath, (err) => {
        if (err) console.error('Failed to delete image file:', err);
      });
    }

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @route   GET /api/products/barcode/:barcode
// @access  PRIVATE
exports.getProductByBarcode = async (req, res, next) => {
  try {
    const product = await Product.findOne({ barcode: req.params.barcode }).populate('category_id');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    next(error);
  }
};
