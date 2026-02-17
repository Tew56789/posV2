# 🎯 POS System - Complete Getting Started Guide

**Status:** ✅ Production Ready  
**Last Updated:** February 14, 2026  
**Version:** 1.0.0

---

## 📚 Table of Contents

1. [Quick Overview](#quick-overview)
2. [System Architecture](#system-architecture)
3. [Prerequisites](#prerequisites)
4. [Installation & Setup](#installation--setup)
5. [Running the System](#running-the-system)
6. [Features & Usage](#features--usage)
7. [Troubleshooting](#troubleshooting)
8. [Deployment](#deployment)
9. [Support](#support)

---

## 🎯 Quick Overview

**POS System** is a comprehensive Point-of-Sale application built with modern web technologies. It's designed for retail businesses to manage sales, inventory, customers, and generate analytics reports.

### Key Highlights
- ✅ **Full-Featured POS:** Sales, inventory, customers, reports
- ✅ **Production Ready:** Tested and optimized
- ✅ **Bilingual UI:** English and Thai language support
- ✅ **Mobile Friendly:** Responsive design for all devices
- ✅ **Real-time Charts:** Sales and profit visualizations
- ✅ **Data Export:** CSV and PDF report generation
- ✅ **Image Support:** Product photos with upload feature
- ✅ **Secure:** JWT authentication and password hashing

---

## 🏗️ System Architecture

```
┌────────────────────────────────────────────────┐
│           FRONTEND (React 18.2)                │
│  - Sales/POS Interface                         │
│  - Inventory Management                        │
│  - Analytics Dashboard                         │
│  - Customer Management                         │
│  - Reports with Charts                         │
└────────────────────────────────────────────────┘
              ↓ (Axios + JWT)
┌────────────────────────────────────────────────┐
│         BACKEND (Express.js)                   │
│  - 47+ RESTful API Endpoints                   │
│  - JWT Authentication                          │
│  - File Upload (Multer)                        │
│  - Input Validation                            │
│  - Error Handling                              │
└────────────────────────────────────────────────┘
              ↓ (Mongoose)
┌────────────────────────────────────────────────┐
│        DATABASE (MongoDB)                      │
│  - 16 Collections/Models                       │
│  - Indexed Fields                              │
│  - Schema Validation                           │
│  - User Data & Transactions                    │
└────────────────────────────────────────────────┘
```

---

## ✅ Prerequisites

Before installing, ensure you have:

- **Node.js** v16 or higher
  ```bash
  node --version  # Should show v16+
  ```

- **npm** v8 or higher
  ```bash
  npm --version   # Should show v8+
  ```

- **MongoDB** (Local or Atlas)
  - Local: Install from https://www.mongodb.com/try/download/community
  - Cloud: Create account at https://www.mongodb.com/cloud/atlas

- **Git** (for cloning repository)
  ```bash
  git --version
  ```

---

## 🚀 Installation & Setup

### Step 1: Clone/Download Project

```bash
# If you have the project folder
cd posV2
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install

# This installs:
# - express (web framework)
# - mongoose (MongoDB connector)
# - jsonwebtoken (JWT auth)
# - bcryptjs (password hashing)
# - multer (file uploads)
# - cors (cross-origin support)
# - dotenv (environment variables)
```

### Step 3: Install Frontend Dependencies

```bash
cd ../frontend
npm install

# This installs:
# - react (UI library)
# - react-router-dom (navigation)
# - axios (HTTP client)
# - tailwindcss (styling)
# - recharts (charts)
# - react-i18next (internationalization)
# - jspdf (PDF generation)
# - papaparse (CSV parsing)
```

### Step 4: Configure Environment Variables

#### Backend Configuration (`backend/.env`)
```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/pos_system
# OR if using MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/pos_system

# JWT Secret
JWT_SECRET=your-super-secret-key-change-this-in-production

# File Upload
upload_DIR=./uploads

# CORS
ALLOWED_ORIGINS=http://localhost:3000
```

#### Frontend Configuration (`frontend/.env` - Optional)
```env
REACT_APP_API_URL=http://localhost:5000
```

### Step 5: Initialize Database

The database will auto-create collections on first use, but you can seed data:

```bash
cd backend

# MongoDB shell
mongo

# In MongoDB shell
use pos_system
db.categories.insert({
  category_name: "Electronics",
  description: "Electronic devices"
})
```

---

## ▶️ Running the System

### Method 1: Development Mode (Recommended)

**Terminal 1 - Start Backend:**
```bash
cd backend
npm run dev

# You should see:
# ✅ Server running on http://localhost:5000
# ✅ Connected to MongoDB
```

**Terminal 2 - Start Frontend:**
```bash
cd frontend
npm start

# Browser will auto-open:
# http://localhost:3000
```

### Method 2: Production Mode

**Build Frontend:**
```bash
cd frontend
npm run build

# Creates optimized /build folder
```

**Start Backend (Production):**
```bash
cd backend
NODE_ENV=production npm start
```

**Serve Frontend (Production):**
```bash
# Option A: Use serve package
npm install -g serve
serve -s build -l 3000

# Option B: Copy to web server
cp -r build/* /var/www/html/
```

---

## 🎨 Features & Usage

### 1. **Login & Authentication**
```
URL: http://localhost:3000
- Enter username & password
- System uses JWT for secure authentication
- Token stored in localStorage (24-hour expiry)
```

**Default Test Account:**
```
Username: admin
Password: password123
(Check database or .env for actual credentials)
```

### 2. **Dashboard**
```
Main hub with:
- Quick stats (today's sales, items, profit)
- Navigation menu
- User profile
- Language selector (EN/TH)
```

### 3. **Sales (Point-of-Sale)**
```
Complete POS workflow:
1. Browse products (with images & stock count)
2. Click products to add to cart
3. Adjust quantities (+/- buttons)
4. Apply discount (if available)
5. Select payment method (Cash/Card/Bank/Cheque)
6. Complete sale
7. Print receipt
```

**Features:**
- Product images with hover effects
- Real-time profit margin calculation
- Stock availability checking
- Discount application
- Multiple payment methods

### 4. **Products Management**
```
Actions:
- VIEW: Browse all products
- CREATE: Add new product with image
- EDIT: Update product details
- DELETE: Remove products
- SEARCH: Find products by name/barcode
```

**Product Fields:**
- Product name
- Barcode (unique)
- Category
- Cost price
- Selling price
- Stock quantity
- Unit of measure
- Product image

### 5. **Stock In (Purchase Orders)**
```
Purchase workflow:
1. Select supplier
2. Select product
3. Enter quantity & cost price
4. Add to purchase list
5. Review order summary
6. Complete purchase
```

**Features:**
- Live subtotal calculation
- Current stock display
- Supplier confirmation
- Confirmation modal before completing
- Success notifications

### 6. **Inventory Management**
```
Three tabs:

[Stock Alerts Tab]
- Set minimum/maximum stock levels
- Automatic alerts when levels reached
- CRUD: Create, Edit, Delete alerts

[Stock Adjustments Tab]
- Record inventory increases/decreases
- Reason tracking
- Adjustment history
- CRUD operations

[Stock Transfers Tab]
- Move inventory between locations
- Status tracking (pending/in_transit/completed)
- Inter-warehouse management
- CRUD operations
```

### 7. **Customers**
```
Customer management:
- VIEW: List all customers
- CREATE: Add new customer
- EDIT: Update customer info
- DELETE: Remove customers
- TRACK: Purchase history
```

**Customer Fields:**
- Customer name
- Phone number
- Email
- Address
- Loyalty points (optional)

### 8. **Reports & Analytics**
```
Dashboard displays:
- Daily Sales: Total revenue, transactions, items
- Monthly Sales: Select month/year for detailed view
- Profit Summary: Revenue, cost, profit, margin %
- Inventory Value: Total stock value, product count
- Low Stock Alerts: Products needing reorder

Visualizations:
- Bar Chart: Daily sales trend
- Pie Chart: Profit distribution

Exports:
- CSV: Download data for Excel
- PDF: Professional report document
```

---

## 🛠️ Troubleshooting

### Frontend Issues

**Problem: Port 3000 already in use**
```bash
# Option 1: Kill process using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Option 2: Use different port
PORT=3001 npm start
```

**Problem: Blank page or 404 errors**
```bash
# Clear cache and reinstall
rm -r node_modules
npm install
npm start
```

**Problem: Images not loading**
```bash
# Check backend is running on 5000
# Verify upload folder exists
cd backend
mkdir -p uploads/products
```

### Backend Issues

**Problem: MongoDB connection fails**
```bash
# Verify MongoDB is running
mongod

# Check connection string
echo $MONGODB_URI

# Should be: mongodb://localhost:27017/pos_system
```

**Problem: Port 5000 already in use**
```bash
# Kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or use different port
PORT=5001 npm start
```

**Problem: Dependencies not installing**
```bash
# Clear npm cache
npm cache clean --force

# Remove node_modules
rm -r node_modules

# Reinstall
npm install
```

### Database Issues

**Problem: No data showing in frontend**
```bash
# Check MongoDB is running and connected
mongod

# Verify database
mongo
show dbs
use pos_system
show collections
db.products.count()
```

**Problem: Cannot login**
```bash
# Check user exists in database
mongo
use pos_system
db.users.findOne({ username: "admin" })

# If empty, insert test user from backend init script
```

---

## 🚀 Deployment

### Simple Deployment Steps

**1. Build Frontend**
```bash
cd frontend
npm run build  # Creates /build folder
```

**2. Deploy to Server**

**Option A: Using Node/PM2**
```bash
# Install PM2
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start "npm start" --name "pos-api"

# Keep running after restart
pm2 startup
pm2 save
```

**Option B: Using Docker**
```bash
# Build images
docker build -t pos-backend ./backend
docker build -t pos-frontend ./frontend

# Run containers
docker run -p 5000:5000 pos-backend
docker run -p 3000:3000 pos-frontend
```

**Option C: Traditional Web Hosting**
```bash
# Upload frontend build to web server
scp -r frontend/build/* user@server:/var/www/html/

# Upload backend to application server
scp -r backend user@server:/opt/pos-system/
cd /opt/pos-system
npm install --production
node src/index.js
```

### Pre-Deployment Checklist

- [ ] Database backup created
- [ ] Environment variables configured for production
- [ ] SSL/HTTPS enabled
- [ ] CORS properly configured
- [ ] Monitoring/logging setup
- [ ] Backup strategy in place
- [ ] API rate limiting enabled
- [ ] Test all critical paths

---

## 📞 Support

### Documentation Files
- `SYSTEM_STATUS_REPORT.md` - Complete system overview
- `QUICK_START_DEPLOYMENT.md` - Deployment guide
- `API_REFERENCE.md` - API endpoints documentation
- `FILE_INDEX.md` - Project file structure
- `FEATURES_STATUS.md` - Feature checklist

### Testing
```bash
# Run test suite
cd ..
./TEST_SUITE.bat  # Windows
./TEST_SUITE.sh   # Mac/Linux
```

### Common Commands

**Backend**
```bash
npm run dev         # Development with auto-reload
npm start           # Production mode
npm run build       # Production build
```

**Frontend**
```bash
npm start           # Development server
npm run build       # Production build
npm test            # Run tests (if configured)
npm run eject       # Eject from Create React App
```

### Getting Help
1. Check documentation files in project root
2. Review error messages in console
3. Check browser console (F12) for JavaScript errors
4. Check backend logs (npm run dev output)
5. Verify MongoDB connection

---

## ✨ System Capabilities Summary

| Feature | Status | Details |
|---------|--------|---------|
| User Authentication | ✅ | JWT with 24h expiry |
| Product Management | ✅ | With images, 7 endpoints |
| Sales/POS | ✅ | Full point-of-sale system |
| Inventory Tracking | ✅ | Alerts, adjustments, transfers |
| Customer Database | ✅ | CRUD operations |
| Discounts/Promotions | ✅ | Fixed amount & percentage |
| Stock Management | ✅ | Real-time tracking |
| Reports & Analytics | ✅ | Charts, export (CSV/PDF) |
| Bilingual UI | ✅ | English & Thai |
| Mobile Responsive | ✅ | Works on all devices |
| Data Export | ✅ | CSV & PDF formats |
| Image Upload | ✅ | Product photos |

---

## 🎯 Success Verification

Your system is working correctly when:

✅ **Login**
- Can log in with credentials
- JWT token created and stored

✅ **Products**
- Can see product list
- Images display correctly
- Can add/edit/delete products

✅ **Sales**
- Can select products for sale
- Cart updates correctly
- Can complete sale

✅ **Reports**
- Dashboard shows metrics
- Charts render correctly
- Can export CSV and PDF

✅ **No Errors**
- No red errors in browser console
- No errors in backend terminal
- MongoDB connected

---

## 🎉 Ready to Go!

Your POS system is **fully operational and ready to use**!

**Start the system:**
1. Open Terminal 1: `cd backend && npm run dev`
2. Open Terminal 2: `cd frontend && npm start`
3. Access: http://localhost:3000

**Questions or Issues?**
- Check documentation files
- Review console output for errors
- Verify all prerequisites are installed

**Congratulations! Your POS system is live! 🚀**

---

**Version:** 1.0.0  
**Last Updated:** February 14, 2026  
**Status:** ✅ Production Ready
