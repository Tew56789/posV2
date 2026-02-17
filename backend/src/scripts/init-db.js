/**
 * Database Initialization Script
 * Run with: node src/scripts/init-db.js
 * This creates demo data for testing the POS system
 */

require('dotenv').config({ path: '.env' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pos_system');
    console.log('✓ Connected to MongoDB');
  } catch (error) {
    console.error('✗ MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

const initializeDB = async () => {
  try {
    // Clear existing data
    console.log('\n🔄 Clearing existing data...');
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Supplier.deleteMany({});

    // Create Demo Users
    console.log('👤 Creating demo users...');
    const users = await User.create([
      {
        name: 'Admin User',
        username: 'admin',
        password: '123456',
        role: 'admin',
        isActive: true,
      },
      {
        name: 'Cashier Staff',
        username: 'cashier',
        password: '123456',
        role: 'staff',
        isActive: true,
      },
    ]);
    console.log(`✓ Created ${users.length} demo users`);

    // Create Categories
    console.log('📂 Creating categories...');
    const categories = await Category.create([
      {
        category_name: 'Electronics',
        description: 'Electronic devices and accessories',
      },
      {
        category_name: 'Food & Beverages',
        description: 'Food and beverage items',
      },
      {
        category_name: 'Clothing',
        description: 'Apparel and fashion items',
      },
      {
        category_name: 'Furniture',
        description: 'Furniture and home decor',
      },
    ]);
    console.log(`✓ Created ${categories.length} categories`);

    // Create Products
    console.log('📦 Creating sample products...');
    const products = await Product.create([
      {
        product_name: 'Laptop Dell',
        barcode: 'DELL12345',
        category_id: categories[0]._id,
        cost_price: 30000,
        selling_price: 45000,
        stock_quantity: 15,
        unit: 'pcs',
      },
      {
        product_name: 'USB Mouse',
        barcode: 'MOUSE001',
        category_id: categories[0]._id,
        cost_price: 200,
        selling_price: 500,
        stock_quantity: 50,
        unit: 'pcs',
      },
      {
        product_name: 'Keyboard Mechanical',
        barcode: 'KEYB001',
        category_id: categories[0]._id,
        cost_price: 1500,
        selling_price: 3000,
        stock_quantity: 25,
        unit: 'pcs',
      },
      {
        product_name: 'Coffee Beans 1kg',
        barcode: 'COFFEE001',
        category_id: categories[1]._id,
        cost_price: 300,
        selling_price: 800,
        stock_quantity: 100,
        unit: 'kg',
      },
      {
        product_name: 'Bottled Water 500ml',
        barcode: 'WATER001',
        category_id: categories[1]._id,
        cost_price: 15,
        selling_price: 50,
        stock_quantity: 200,
        unit: 'pcs',
      },
      {
        product_name: 'T-Shirt Cotton',
        barcode: 'TSHIRT001',
        category_id: categories[2]._id,
        cost_price: 200,
        selling_price: 600,
        stock_quantity: 80,
        unit: 'pcs',
      },
      {
        product_name: 'Jeans Blue',
        barcode: 'JEANS001',
        category_id: categories[2]._id,
        cost_price: 1000,
        selling_price: 2500,
        stock_quantity: 45,
        unit: 'pcs',
      },
      {
        product_name: 'Office Chair',
        barcode: 'CHAIR001',
        category_id: categories[3]._id,
        cost_price: 3000,
        selling_price: 7000,
        stock_quantity: 20,
        unit: 'pcs',
      },
      {
        product_name: 'Desk Lamp LED',
        barcode: 'LAMP001',
        category_id: categories[3]._id,
        cost_price: 500,
        selling_price: 1200,
        stock_quantity: 60,
        unit: 'pcs',
      },
    ]);
    console.log(`✓ Created ${products.length} sample products`);

    // Create Suppliers
    console.log('🏭 Creating suppliers...');
    const suppliers = await Supplier.create([
      {
        supplier_name: 'Tech Supplies Co.',
        phone: '+66812345678',
        address: '123 Tech Street, Bangkok',
      },
      {
        supplier_name: 'Food & Beverage Ltd.',
        phone: '+66812345679',
        address: '456 Market Road, Bangkok',
      },
      {
        supplier_name: 'Fashion Wholesale',
        phone: '+66812345680',
        address: '789 Fashion Ave, Bangkok',
      },
      {
        supplier_name: 'Furniture Factory',
        phone: '+66812345681',
        address: '321 Industrial Park, Bangkok',
      },
    ]);
    console.log(`✓ Created ${suppliers.length} suppliers`);

    console.log('\n✅ Database Initialization Complete!\n');
    console.log('📝 Demo Credentials:');
    console.log('   Username: admin');
    console.log('   Password: 123456');
    console.log('   Role: Admin\n');
    console.log('   Username: cashier');
    console.log('   Password: 123456');
    console.log('   Role: Staff\n');

    process.exit(0);
  } catch (error) {
    console.error('✗ Initialization Failed:', error.message);
    process.exit(1);
  }
};

const main = async () => {
  await connectDB();
  await initializeDB();
};

main();
