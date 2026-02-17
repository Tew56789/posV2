# 📂 ระบบ POS - ดัชนีไฟล์ที่สมบูรณ์

ข้อมูลอ้างอิงด่วนสำหรับการค้นหาไฟล์ทั้งหมดและทำใช้ของแต่ละไฟล์

---

## 🏠 ไฟล์ในไดเรกทอรี่ Root

| ไฟล์ | ทำใช้ |
|------|---------|
| [README.md](README.md) | เอกสารหลักของโครงการ |
| [SETUP.md](SETUP.md) | คู่มือการติดตั้งแบบทีละขั้นตอน |
| [API_REFERENCE.md](API_REFERENCE.md) | เอกสารอ้างอิง API ที่สมบูรณ์ |
| [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | ข้อมูลโครงการ & สถิติ |

---

## 🔙 ไฟล์ Backend

### ไฟล์การตั้งค่า
- [backend/package.json](backend/package.json) - Dependencies & npm scripts
- [backend/.env](backend/.env) - ตัวแปรสภาพแวดล้อม (PORT, MongoDB URI, JWT)
- [backend/.gitignore](backend/.gitignore) - Git ignore patterns

### จุดเข้าหลัก
- [backend/src/index.js](backend/src/index.js) - Express server setup, middleware, routes

### ตั้งค่าฐานข้อมูล
- [backend/src/config/database.js](backend/src/config/database.js) - การเชื่อมต่อ MongoDB

### Data Models (8 ไฟล์)
```
backend/src/models/
├── User.js           - User schema ด้วย password hashing
├── Category.js       - หมวดหมู่สินค้า
├── Product.js        - สินค้าพร้อมติดตามสินค้า
├── Supplier.js       - ข้อมูลผู้จัดจำหน่าย
├── Purchase.js       - บันทึกรับสินค้า
├── PurchaseItem.js   - รายการรับสินค้าแต่ละชิ้น
├── Sale.js           - ธุรกรรมการขาย
└── SaleItem.js       - รายการขายแต่ละชิ้น
```

### ตรรกะธุรกิจ (7 ไฟล์)
```
backend/src/controllers/
├── authController.js      - ลงทะเบียน, เข้าสู่ระบบ, JWT
├── categoryController.js  - Category CRUD
├── productController.js   - Product CRUD & ค้นหาบาร์โค้ด
├── supplierController.js  - การจัดการผู้จัดจำหน่าย
├── purchaseController.js  - ต่อเนื่องการดำเนินการรับสินค้า
├── saleController.js      - ธุรกรรมการขาย
└── reportController.js    - วิเคราะห์ & รายงาน
```

### API Routes (7 ไฟล์)
```
backend/src/routes/
├── authRoutes.js      - /api/auth/**
├── categoryRoutes.js  - /api/categories/**
├── productRoutes.js   - /api/products/**
├── supplierRoutes.js  - /api/suppliers/**
├── purchaseRoutes.js  - /api/purchases/**
├── saleRoutes.js      - /api/sales/**
└── reportRoutes.js    - /api/reports/**
```

### Middleware (2 ไฟล์)
```
backend/src/middleware/
├── auth.js            - JWT verification & role authorization
└── errorHandler.js    - Global error handling
```

### Database Initialization
- [backend/src/scripts/init-db.js](backend/src/scripts/init-db.js) - สร้างข้อมูลทดลอง

---

## 🎨 ไฟล์ Frontend

### ไฟล์การตั้งค่า
- [frontend/package.json](frontend/package.json) - Dependencies & npm scripts
- [frontend/.gitignore](frontend/.gitignore) - Git ignore patterns
- [frontend/tailwind.config.js](frontend/tailwind.config.js) - Tailwind CSS config
- [frontend/postcss.config.js](frontend/postcss.config.js) - PostCSS config
- [frontend/jsconfig.json](frontend/jsconfig.json) - JavaScript config

### ไฟล์แอปพลิเคชันหลัก
- [frontend/src/App.jsx](frontend/src/App.jsx) - Main app ด้วย React Router & routes ทั้งหมด
- [frontend/src/index.js](frontend/src/index.js) - React entry point
- [frontend/src/index.css](frontend/src/index.css) - Global styles ด้วย Tailwind

### HTML Template
- [frontend/public/index.html](frontend/public/index.html) - HTML page template

### หน้า (6 ไฟล์)
```
frontend/src/pages/
├── Login.jsx       - หน้าตรวจสอบสิทธิ์
├── Dashboard.jsx   - ศูนย์การนำทางหลัก
├── Sales.jsx       - อินเทอร์เฟส Point of Sale
├── StockIn.jsx     - การจัดการสินค้าคงคลัง
├── Products.jsx    - CRUD การจัดการสินค้า
└── Reports.jsx     - วิเคราะห์ & รายงาน
```

### Components (1 ไฟล์)
```
frontend/src/components/
└── ProtectedRoute.jsx - Route protection wrapper
```

### API Service
```
frontend/src/services/
└── api.js - Axios client ด้วย API calls ทั้งหมด
```

---

## 🔍 Feature Location Guide

### ฟีเจอร์ | Backend | Frontend
|---------|---------|----------|
| **User Login** | [authController.js](backend/src/controllers/authController.js#L32) | [Login.jsx](frontend/src/pages/Login.jsx) |
| **ธุรกรรมการขาย** | [saleController.js](backend/src/controllers/saleController.js) | [Sales.jsx](frontend/src/pages/Sales.jsx) |
| **ค้นหาบาร์โค้ด** | [productController.js](backend/src/controllers/productController.js#L89) | [Sales.jsx](frontend/src/pages/Sales.jsx#L50) |
| **รับสินค้า/ซื้อ** | [purchaseController.js](backend/src/controllers/purchaseController.js) | [StockIn.jsx](frontend/src/pages/StockIn.jsx) |
| **การจัดการสินค้า** | [productController.js](backend/src/controllers/productController.js) | [Products.jsx](frontend/src/pages/Products.jsx) |
| **การจัดการหมวดหมู่** | [categoryController.js](backend/src/controllers/categoryController.js) | [Products.jsx](frontend/src/pages/Products.jsx) |
| **รายงานรายวัน** | [reportController.js](backend/src/controllers/reportController.js#L8) | [Reports.jsx](frontend/src/pages/Reports.jsx#L30) |
| **รายงานรายเดือน** | [reportController.js](backend/src/controllers/reportController.js#L33) | [Reports.jsx](frontend/src/pages/Reports.jsx#L70) |
| **สรุปกำไร** | [reportController.js](backend/src/controllers/reportController.js#L60) | [Reports.jsx](frontend/src/pages/Reports.jsx#L140) |
| **JWT Auth** | [auth.js](backend/src/middleware/auth.js) | [api.js](frontend/src/services/api.js#L13) |
| **Role Protection** | [auth.js](backend/src/middleware/auth.js#L32) | [ProtectedRoute.jsx](frontend/src/components/ProtectedRoute.jsx) |
| **ฐานข้อมูล Models** | [models/](backend/src/models/) | N/A |
| **API Endpoints** | [routes/](backend/src/routes/) | [api.js](frontend/src/services/api.js) |

---

## 📡 API Endpoint Reference

### ตรวจสอบสิทธิ์
- **ไฟล์:** [backend/src/routes/authRoutes.js](backend/src/routes/authRoutes.js)
- **Controller:** [backend/src/controllers/authController.js](backend/src/controllers/authController.js)
- Endpoints:
  - POST /api/auth/register
  - POST /api/auth/login
  - GET /api/auth/me

### สินค้า
- **ไฟล์:** [backend/src/routes/productRoutes.js](backend/src/routes/productRoutes.js)
- **Controller:** [backend/src/controllers/productController.js](backend/src/controllers/productController.js)
- Endpoints:
  - POST /api/products
  - GET /api/products
  - GET /api/products/barcode/:barcode
  - GET /api/products/:id
  - PUT /api/products/:id
  - DELETE /api/products/:id

### หมวดหมู่
- **ไฟล์:** [backend/src/routes/categoryRoutes.js](backend/src/routes/categoryRoutes.js)
- **Controller:** [backend/src/controllers/categoryController.js](backend/src/controllers/categoryController.js)
- Endpoints: CRUD operations สำหรับหมวดหมู่

### ผู้จัดจำหน่าย
- **ไฟล์:** [backend/src/routes/supplierRoutes.js](backend/src/routes/supplierRoutes.js)
- **Controller:** [backend/src/controllers/supplierController.js](backend/src/controllers/supplierController.js)
- Endpoints: CRUD operations สำหรับผู้จัดจำหน่าย

### ซื้อ (รับสินค้า)
- **ไฟล์:** [backend/src/routes/purchaseRoutes.js](backend/src/routes/purchaseRoutes.js)
- **Controller:** [backend/src/controllers/purchaseController.js](backend/src/controllers/purchaseController.js)
- Endpoints:
  - POST /api/purchases (สร้างการซื้อ)
  - GET /api/purchases (แสดงรายการทั้งหมด)
  - GET /api/purchases/:id (ดูรายละเอียด)

### ขาย
- **ไฟล์:** [backend/src/routes/saleRoutes.js](backend/src/routes/saleRoutes.js)
- **Controller:** [backend/src/controllers/saleController.js](backend/src/controllers/saleController.js)
- Endpoints:
  - POST /api/sales (สร้างการขาย)
  - GET /api/sales (แสดงรายการทั้งหมด)
  - GET /api/sales/:id (ดูรายละเอียด)

### รายงาน
- **ไฟล์:** [backend/src/routes/reportRoutes.js](backend/src/routes/reportRoutes.js)
- **Controller:** [backend/src/controllers/reportController.js](backend/src/controllers/reportController.js)
- Endpoints:
  - GET /api/reports/daily-sales
  - GET /api/reports/monthly-sales
  - GET /api/reports/profit-summary
  - GET /api/reports/inventory

---

## 🗄️ Database Schema Location

ฐานข้อมูล Models ทั้งหมดอยู่ใน `backend/src/models/`:

| Model | ไฟล์ | Collections & Fields |
|-------|------|---------------------|
| User | [User.js](backend/src/models/User.js) | จัดเก็บข้อมูลประจำตัวและบทบาท |
| Category | [Category.js](backend/src/models/Category.js) | หมวดหมู่สินค้า |
| Product | [Product.js](backend/src/models/Product.js) | สินค้าคงคลังพร้อมราคา |
| Supplier | [Supplier.js](backend/src/models/Supplier.js) | ข้อมูลผู้จัดจำหน่าย |
| Purchase | [Purchase.js](backend/src/models/Purchase.js) | บันทึกรับสินค้า |
| PurchaseItem | [PurchaseItem.js](backend/src/models/PurchaseItem.js) | รายการซื้อแต่ละชิ้น |
| Sale | [Sale.js](backend/src/models/Sale.js) | ธุรกรรมการขาย |
| SaleItem | [SaleItem.js](backend/src/models/SaleItem.js) | รายการขายแต่ละชิ้น |

---

## 🔐 Security Implementation Files

| ฟีเจอร์ความปลอดภัย | ตำแหน่ง |
|------------------|----------|
| Password Hashing | [backend/src/models/User.js](backend/src/models/User.js#L23) |
| JWT Generation | [backend/src/controllers/authController.js](backend/src/controllers/authController.js#L6) |
| JWT Verification | [backend/src/middleware/auth.js](backend/src/middleware/auth.js) |
| Role Authorization | [backend/src/middleware/auth.js](backend/src/middleware/auth.js#L32) |
| CORS Setup | [backend/src/index.js](backend/src/index.js#L15) |
| Error Handling | [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js) |
| Token Interceptor | [frontend/src/services/api.js](frontend/src/services/api.js#L13) |
| Route Protection | [frontend/src/components/ProtectedRoute.jsx](frontend/src/components/ProtectedRoute.jsx) |

---

## 🎨 UI/UX Components Location

### Layout Components
- **Dashboard Layout:** [frontend/src/pages/Dashboard.jsx](frontend/src/pages/Dashboard.jsx#L30) - Sidebar, header
- **Navigation:** [frontend/src/pages/Dashboard.jsx](frontend/src/pages/Dashboard.jsx#L50) - Menu items

### Form Components
- **Login Form:** [frontend/src/pages/Login.jsx](frontend/src/pages/Login.jsx#L22)
- **Product Form:** [frontend/src/pages/Products.jsx](frontend/src/pages/Products.jsx#L110)
- **Stock In Form:** [frontend/src/pages/StockIn.jsx](frontend/src/pages/StockIn.jsx#L100)

### Data Display
- **Product Table:** [frontend/src/pages/Products.jsx](frontend/src/pages/Products.jsx#L220)
- **Sales Cart:** [frontend/src/pages/Sales.jsx](frontend/src/pages/Sales.jsx#L220)
- **Reports Grid:** [frontend/src/pages/Reports.jsx](frontend/src/pages/Reports.jsx#L70)

### Styling
- **Tailwind Config:** [frontend/tailwind.config.js](frontend/tailwind.config.js)
- **Global CSS:** [frontend/src/index.css](frontend/src/index.css)

---

## 📊 Configuration Files

### Backend
- **Server:** [backend/src/index.js](backend/src/index.js) - PORT, middleware setup
- **Database:** [backend/src/config/database.js](backend/src/config/database.js) - MongoDB URI
- **Environment:** [backend/.env](backend/.env) - การตั้งค่าทั้งหมด

### Frontend
- **Routes:** [frontend/src/App.jsx](frontend/src/App.jsx) - React Router setup
- **API Base:** [frontend/src/services/api.js](frontend/src/services/api.js#L3) - BASE_URL
- **CSS:** [frontend/tailwind.config.js](frontend/tailwind.config.js) - Styling config

---

## 🧪 ทดสอบ & ทดลอง

### database Initialization
- **สคริปต์:** [backend/src/scripts/init-db.js](backend/src/scripts/init-db.js)
- **สร้าง:** ผู้ใช้ 2 คน, หมวดหมู่ 4 อัน, สินค้า 9 รายการ, ผู้จัดจำหน่าย 4 ราย
- **ข้อมูลประจำตัวทดลอง:** admin/123456, cashier/123456

---

## 📑 Documentation Files

| เอกสาร | ตำแหน่ง | ทำใช้ |
|----------|----------|---------|
| README | [README.md](README.md) | ข้อมูลโครงการและฟีเจอร์ |
| Setup Guide | [SETUP.md](SETUP.md) | คำแนะนำการติดตั้ง |
| API Reference | [API_REFERENCE.md](API_REFERENCE.md) | เอกสาร API |
| Project Summary | [PROJECT_SUMMARY.md](PROJECT_SUMMARY.md) | สถิติ & ข้อมูลโครงการ |
| File Index | [FILE_INDEX.md](FILE_INDEX.md) | ไฟล์นี้ |

---

## 💡 วิธีค้นหาสิ่งต่างๆ

### หากต้องการ... | ให้ดู...
|---|---|
| เปลี่ยนตรรกะเข้าสู่ระบบ | [backend/src/controllers/authController.js](backend/src/controllers/authController.js) |
| เพิ่มฟิลด์สินค้าใหม่ | [backend/src/models/Product.js](backend/src/models/Product.js) |
| แก้ไขการคำนวณการขาย | [backend/src/controllers/saleController.js](backend/src/controllers/saleController.js) |
| เปลี่ยนสีของ UI | [frontend/src/pages/](frontend/src/pages/) & [tailwind.config.js](frontend/tailwind.config.js) |
| เพิ่มรายงานใหม่ | [backend/src/controllers/reportController.js](backend/src/controllers/reportController.js) + [frontend/src/pages/Reports.jsx](frontend/src/pages/Reports.jsx) |
| แก้ไข Schema ฐานข้อมูล | [backend/src/models/](backend/src/models/) |
| เปลี่ยนข้อความข้อผิดพลาด API | [backend/src/middleware/errorHandler.js](backend/src/middleware/errorHandler.js) |
| เพิ่มบทบาทใหม่ | [backend/src/models/User.js](backend/src/models/User.js) + [auth.js](backend/src/middleware/auth.js) |

---

## 📦 ข้อมูล Dependency

### Backend Dependencies (ใน [backend/package.json](backend/package.json))
- express - Web framework
- mongoose - MongoDB driver
- bcryptjs - Password hashing
- jsonwebtoken - JWT tokens
- dotenv - ตัวแปรสภาพแวดล้อม
- cors - Cross-origin requests
- morgan - HTTP logging

### Frontend Dependencies (ใน [frontend/package.json](frontend/package.json))
- react - UI library
- react-router-dom - Routing
- axios - HTTP client
- tailwindcss - CSS framework
- react-icons - Icons

---

## ✅ Checklist สำหรับงานทั่วไป

### เพื่อเรียกใช้ระบบ:
- [ ] เริ่มต้น MongoDB (mongod)
- [ ] เรียกใช้ [backend/src/scripts/init-db.js](backend/src/scripts/init-db.js)
- [ ] เริ่มต้น backend: `npm run dev` ใน [backend/](backend/)
- [ ] เริ่มต้น frontend: `npm start` ใน [frontend/](frontend/)
- [ ] เปิด http://localhost:3000

### เพื่อเพิ่ม API endpoint ใหม่:
- [ ] สร้างเมธอดใน controller (เช่น [productController.js](backend/src/controllers/productController.js))
- [ ] เพิ่ม route ในไฟล์ routes ที่สอดคล้อง (เช่น [productRoutes.js](backend/src/routes/productRoutes.js))
- [ ] ทดสอบด้วย curl หรือ Postman
- [ ] เพิ่มการเรียก [frontend/src/services/api.js](frontend/src/services/api.js)
- [ ] ใช้ใน React component

### เพื่อแก้ไขฐานข้อมูล:
- [ ] แก้ไขไฟล์ model ใน [backend/src/models/](backend/src/models/)
- [ ] อัปเดต controller ที่เกี่ยวข้อง
- [ ] เรียกใช้ [init-db.js](backend/src/scripts/init-db.js) ใหม่เพื่อรีเซ็ต
- [ ] อัปเดต frontend หากจำเป็น

---

**อัปเดตครั้งล่าสุด:** 14 กุมภาพันธ์ 2026
**เวอร์ชัน:** 1.0.0
**ไฟล์ทั้งหมด:** 50+
