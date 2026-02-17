# ระบบ POS - คู่มือการตั้งค่าที่สมบูรณ์

ระบบ Point of Sale (POS) ระดับมืออาชีพที่สร้างโดยใช้ Node.js, React และ MongoDB ออกแบบมาด้วย ความปลอดภัย, ความสามารถในการปรับขนาด และ UI/UX ที่สวยงาม

## 📋 โครงสร้างโครงการ

```
posV2/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # การเชื่อมต่อ MongoDB
│   │   ├── models/
│   │   │   ├── User.js              # User authentication schema
│   │   │   ├── Category.js          # หมวดหมู่สินค้า
│   │   │   ├── Product.js           # สินค้า inventory
│   │   │   ├── Supplier.js          # การจัดการผู้จัดจำหน่าย
│   │   │   ├── Purchase.js          # บันทึกรับสินค้า
│   │   │   ├── PurchaseItem.js      # รายการรับสินค้า
│   │   │   ├── Sale.js              # ธุรกรรมการขาย
│   │   │   └── SaleItem.js          # รายการขาย
│   │   ├── controllers/
│   │   │   ├── authController.js    # ตรรกะการตรวจสอบสิทธิ์
│   │   │   ├── productController.js # CRUD สินค้า & การดำเนินการ
│   │   │   ├── categoryController.js# การจัดการหมวดหมู่
│   │   │   ├── supplierController.js# การจัดการผู้จัดจำหน่าย
│   │   │   ├── purchaseController.js# การดำเนินการรับสินค้า
│   │   │   ├── saleController.js    # ธุรกรรมการขาย
│   │   │   └── reportController.js  # รายงาน & วิเคราะห์
│   │   ├── routes/
│   │   │   ├── authRoutes.js        # Auth endpoints
│   │   │   ├── productRoutes.js     # Product endpoints
│   │   │   ├── categoryRoutes.js    # Category endpoints
│   │   │   ├── supplierRoutes.js    # Supplier endpoints
│   │   │   ├── purchaseRoutes.js    # Purchase endpoints
│   │   │   ├── saleRoutes.js        # Sale endpoints
│   │   │   └── reportRoutes.js      # Report endpoints
│   │   ├── middleware/
│   │   │   ├── auth.js              # JWT authentication & authorization
│   │   │   └── errorHandler.js      # Global error handling
│   │   └── index.js                 # จุดเข้าเซิร์ฟเวอร์หลัก
│   ├── package.json
│   ├── .env
│   └── .gitignore
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx            # หน้าเข้าสู่ระบบ
│   │   │   ├── Dashboard.jsx        # แดชบอร์ดหลัก
│   │   │   ├── Sales.jsx            # อินเทอร์เฟส Point of Sale
│   │   │   ├── StockIn.jsx          # การจัดการรับสินค้า
│   │   │   ├── Products.jsx         # การจัดการสินค้า
│   │   │   └── Reports.jsx          # รายงาน & วิเคราะห์
│   │   ├── components/
│   │   │   └── ProtectedRoute.jsx   # องค์ประกอบการป้องกัน route
│   │   ├── services/
│   │   │   └── api.js               # API service layer ที่มี Axios
│   │   ├── App.jsx                  # องค์ประกอบแอปหลัก
│   │   ├── index.js                 # React entry point
│   │   └── index.css                # Global styles ด้วย Tailwind
│   ├── public/
│   │   └── index.html               # HTML template
│   ├── package.json
│   └── .gitignore
└── README.md

```

## 🚀 การติดตั้ง & การตั้งค่า

### สิ่งที่ต้องมี
- Node.js (v14+)
- MongoDB ทำงานในเครื่องหรือสตริงการเชื่อมต่อ MongoDB Atlas
- npm หรือ yarn

### ขั้นตอน 1: ตั้งค่า Backend

```bash
cd backend

# ติดตั้ง dependencies
npm install

# ตั้งค่าตัวแปรสภาพแวดล้อม
# แก้ไขไฟล์ .env:
# - PORT: 5000
# - MONGODB_URI: mongodb://localhost:27017/pos_system
# - JWT_SECRET: your-secret-key (เปลี่ยนในการใช้งานจริง)
# - NODE_ENV: development

# เริ่มต้นเซิร์ฟเวอร์ backend (development)
npm run dev

# หรือเริ่มต้นเซิร์ฟเวอร์ backend (production)
npm start
```

**Backend จะทำงานที่:** `http://localhost:5000`

### ขั้นตอน 2: ตั้งค่า Frontend

```bash
cd frontend

# ติดตั้ง dependencies
npm install

# เริ่มต้นเซิร์ฟเวอร์พัฒนา frontend
npm start

# สร้างสำหรับการใช้งานจริง
npm run build
```

**Frontend จะทำงานที่:** `http://localhost:3000`

## 📚 ฐานข้อมูล Models (ตามไดอะแกรม ER)

### User Model
- user_id (Primary Key)
- name, username, password (hashed)
- role (admin, staff)
- created_at, updated_at

### Category Model
- category_id (Primary Key)
- category_name, description
- created_at, updated_at

### Product Model
- product_id (Primary Key)
- product_name, barcode (unique)
- category_id (Foreign Key → Category)
- cost_price, selling_price
- stock_quantity, unit type
- created_at, updated_at

### Supplier Model
- supplier_id (Primary Key)
- supplier_name, phone, address
- created_at, updated_at

### Purchase Model
- purchase_id (Primary Key)
- supplier_id (Foreign Key → Supplier)
- total_cost, purchase_date
- created_by (Foreign Key → User)
- purchase_status (completed, pending, cancelled)

### PurchaseItem Model
- purchase_item_id (Primary Key)
- purchase_id (Foreign Key → Purchase)
- product_id (Foreign Key → Product)
- quantity, cost_price

### Sale Model
- sale_id (Primary Key)
- total_amount, payment_method
- sale_date, created_by (Foreign Key → User)
- sale_status (completed, pending, returned, cancelled)

### SaleItem Model
- sale_item_id (Primary Key)
- sale_id (Foreign Key → Sale)
- product_id (Foreign Key → Product)
- quantity, price

## 🔐 ตรวจสอบสิทธิ์ & การให้สิทธิ์

### Endpoint เข้าสู่ระบบ
```
POST /api/auth/login
Body: { username, password }
Returns: { token, user }
```

### ข้อมูลประจำตัวทดลอง
- ชื่อผู้ใช้: `admin`
- รหัสผ่าน: `123456`
- (ตั้งค่าใน MongoDB ระหว่างการเริ่มต้น)

### Role-Based Access Control
- **Admin**: เข้าถึง Stock In, Product Management, Supplier Management
- **Staff**: เข้าถึง Sales, Reports, View Products

## 📡 API Endpoints

### Auth Routes (`/api/auth`)
- `POST /register` - ลงทะเบียนผู้ใช้ใหม่
- `POST /login` - เข้าสู่ระบบผู้ใช้
- `GET /me` - รับผู้ใช้ปัจจุบัน (Protected)

### Product Routes (`/api/products`)
- `POST /` - สร้างสินค้า (Admin)
- `GET /` - รับสินค้าทั้งหมด
- `GET /barcode/:barcode` - รับตามบาร์โค้ด
- `GET /:id` - รับตาม ID
- `PUT /:id` - อัปเดตสินค้า (Admin)
- `DELETE /:id` - ลบสินค้า (Admin)

### Category Routes (`/api/categories`)
- `POST /` - สร้างหมวดหมู่ (Admin)
- `GET /` - รับหมวดหมู่ทั้งหมด
- `GET /:id` - รับตาม ID
- `PUT /:id` - อัปเดต (Admin)
- `DELETE /:id` - ลบ (Admin)

### Supplier Routes (`/api/suppliers`)
- `POST /` - สร้างผู้จัดจำหน่าย (Admin)
- `GET /` - รับผู้จัดจำหน่ายทั้งหมด
- `PUT /:id` - อัปเดต (Admin)
- `DELETE /:id` - ลบ (Admin)

### Purchase Routes (`/api/purchases`)
- `POST /` - สร้างการซื้อ (Admin)
- `GET /` - รับการซื้อทั้งหมด
- `GET /:id` - รับตาม ID

### Sale Routes (`/api/sales`)
- `POST /` - สร้างการขาย (ผู้ใช้ใด ๆ)
- `GET /` - รับการขายทั้งหมด
- `GET /:id` - รับตาม ID

### Report Routes (`/api/reports`)
- `GET /daily-sales` - รายงานยอดขายรายวัน
- `GET /monthly-sales?month=1&year=2024` - รายงานรายเดือน
- `GET /profit-summary?startDate=...&endDate=...` - วิเคราะห์กำไร
- `GET /inventory` - สถานะสินค้าคงคลัง

## 🎨 ฟีเจอร์ Frontend

### หน้าที่ใช้งาน

1. **หน้าเข้าสู่ระบบ** (`/login`)
   - ตรวจสอบสิทธิ์ที่ปลอดภัย
   - การจัดการข้อผิดพลาด
   - แสดงข้อมูลประจำตัวทดลอง

2. **แดชบอร์ด** (`/dashboard`)
   - ศูนย์การนำทางหลัก
   - การเข้าถึงอย่างรวดเร็วไปยังฟีเจอร์ทั้งหมด
   - แสดงข้อมูลผู้ใช้
   - Responsive sidebar

3. **การขาย** (`/sales`)
   - การสแกนบาร์โค้ด
   - ค้นหาสินค้า
   - รถเข็นช็อปปิ้ง
   - วิธีการชำระเงินหลายวิธี
   - การตรวจสอบสินค้าคงคลัง
   - การสร้างใบเสร็จ

4. **รับสินค้า** (`/stock-in`)
   - เลือกผู้จัดจำหน่าย
   - เพิ่มสินค้าหลายรายการ
   - ราคาต้นทุนต่อรายการ
   - สรุปการซื้อ
   - การอัปเดตสินค้าคงคลังโดยอัตโนมัติ

5. **สินค้า** (`/products`)
   - การดำเนินการ CRUD แบบเต็ม
   - การจัดการบาร์โค้ด
   - การกรองตามหมวดหมู่
   - การแสดงปริมาณสินค้าคงคลัง
   - การคำนวณมาร์จิน กำไร
   - การกระทำจำนวนมาก

6. **รายงาน** (`/reports`)
   - สรุปยอดขายรายวัน
   - วิเคราะห์ยอดขายรายเดือน
   - งบการเงินกำไร & ขาดทุน
   - การประเมินค่าคลังสินค้า
   - เตือนสินค้าน้อย
   - ดาวน์โหลดรายงาน (JSON)

## 🌐 เทคโนโลยีที่ใช้

### Backend
- **Express.js** - Web framework
- **MongoDB & Mongoose** - Database & ODM
- **JWT** - ตรวจสอบสิทธิ์
- **Bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP logging

### Frontend
- **React** - UI library
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Tailwind CSS** - Utility-first CSS
- **React Icons** - Icon components

## 🔒 ฟีเจอร์ความปลอดภัย

✅ **Password Hashing** - Bcryptjs ที่มี 10 salt rounds
✅ **JWT Authentication** - ตรวจสอบสิทธิ์โดยใช้โทเค็น
✅ **Role-Based Access Control** - บทบาท Admin/Staff
✅ **Input Validation** - การตรวจสอบบนฝั่งเซิร์ฟเวอร์
✅ **Error Handling** - Global error middleware
✅ **CORS** - ตั้งค่าสำหรับการใช้งานจริง
✅ **Environment Variables** - การป้องกันข้อมูลที่ละเอียดอ่อน

## ⚡ การปรับปรุงประสิทธิภาพ

- API request caching ด้วย Axios interceptors
- Lazy loading ขององค์ประกอบ
- ประสิทธิภาพการค้นหาฐานข้อมูลโดยใช้ Mongoose
- ขนาด bundle ที่น้อยที่สุดด้วยการปรับให้เหมาะสม React
- CSS optimization ด้วย Tailwind

## 📊 ขั้นตอนระบบ (ตามไดอะแกรม)

1. **เข้าสู่ระบบ** → ตรวจสอบสิทธิ์ผู้ใช้
2. **แดชบอร์ดหลัก** → เลือกการดำเนินการ
3. **การขาย** → สแกนบาร์โค้ด → เพิ่มไปยังรถเข็น → เลือกวิธีการชำระเงิน → สมบูรณ์การขาย
4. **รับสินค้า** → เลือกผู้จัดจำหน่าย → เพิ่มสินค้า → คำนวณต้นทุน → ยืนยันการซื้อ
5. **การจัดการสินค้า** → เพิ่ม/แก้ไข/ลบสินค้าและหมวดหมู่
6. **รายงาน** → ดูรายงานรายวัน/รายเดือน, วิเคราะห์กำไร, สถานะคลังสินค้า
7. **ออกจากระบบ** → สิ้นสุดเซสชัน

## 🧪 ทดสอบระบบ

### สร้างบัญชี Admin ทดลอง
```javascript
// ใน MongoDB:
db.users.insertOne({
  name: "Admin User",
  username: "admin",
  password: bcrypt("123456"), // ใช้ bcryptjs เพื่อ hash
  role: "admin",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

### ลำดับการทดสอบ
1. เข้าสู่ระบบด้วย admin
2. สร้างหมวดหมู่
3. สร้างสินค้าพร้อมบาร์โค้ด
4. สร้างผู้จัดจำหน่าย
5. เพิ่มสินค้า (Stock In)
6. ประมวลผลการขาย
7. ดูรายงาน

## 🐛 การแก้ไขปัญหา

### MongoDB Connection Failed
- ตรวจสอบให้แน่ใจว่า MongoDB ทำงาน: `mongod`
- ตรวจสอบ MONGODB_URI ใน .env
- ใช้สตริงการเชื่อมต่อ MongoDB Atlas หากฐานข้อมูลในพื้นที่ไม่สามารถใช้ได้

### CORS Errors
- Backend CORS ตั้งค่าให้อนุญาต localhost:3000
- สำหรับการใช้งานจริง อัปเดตการตั้งค่า CORS ใน `backend/src/index.js`

### Authentication Token Expired
- โทเค็นหมดอายุหลังจาก 7 วัน (ปรับได้)
- ผู้ใช้จะถูกเปลี่ยนเส้นทางไปยังการเข้าสู่ระบบเมื่อโทเค็นหมดอายุ

### Port Already in Use
- เปลี่ยน PORT ใน .env (backend)
- เปลี่ยน PORT ในคำสั่ง npm start (frontend): `PORT=3001 npm start`

## 📝 การปรับปรุงในอนาคต

- [ ] Multi-user real-time sync
- [ ] Receipt printing
- [ ] Customer loyalty program
- [ ] Advanced analytics dashboard
- [ ] Mobile app version
- [ ] Backup & restore functionality
- [ ] Email notifications
- [ ] Multi-language support

## 📝 ลิขสิทธิ์

โครงการนี้เป็นกรรมสิทธิ์และเป็นความลับ

## 👨‍💻 การสนับสนุน

หากมีปัญหาหรือคำถาม โปรดติดต่อทีมพัฒนา

---

**สร้าง:** กุมภาพันธ์ 2026
**เวอร์ชัน:** 1.0.0
**สถานะ:** พร้อมใช้งานในการใช้งานจริง
