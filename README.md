# ระบบ POS (Point of Sale)

เอกสารนี้อธิบายวิธีติดตั้ง, วิธีรัน, วิธีทดสอบ และวิธีใช้งานโปรแกรม POS ของโปรเจกต์ `posV2` (ภาษาไทย)

## 1) เทคโนโลยีที่ใช้
- Frontend: React + TailwindCSS
- Backend: Node.js + Express
- Database: MongoDB (Mongoose)
- Authentication: JWT
- i18n: ไทย/อังกฤษ

## 2) สิ่งที่ต้องมี
- Node.js 16+ และ npm
- MongoDB ที่พร้อมใช้งาน
- PowerShell/Terminal อย่างน้อย 2 หน้าต่าง

## 3) โครงสร้างโครงการ (ภาษาไทย)
```text
posV2/
├─ backend/                        โค้ดฝั่งเซิร์ฟเวอร์
│  ├─ src/
│  │  ├─ config/                  ตั้งค่าการเชื่อมต่อระบบ เช่น DB
│  │  ├─ controllers/             ตรรกะการทำงานของแต่ละ API
│  │  ├─ middleware/              ตัวกลาง เช่น auth, validation, error handler
│  │  ├─ models/                  โครงสร้างข้อมูล (Mongoose Models)
│  │  ├─ routes/                  เส้นทาง API
│  │  ├─ scripts/                 สคริปต์ช่วยงาน เช่น migration/init/release check
│  │  ├─ tests/                   ชุดทดสอบ backend
│  │  ├─ utils/                   ฟังก์ชันช่วยเหลือกลาง
│  │  └─ validators/              กฎตรวจสอบข้อมูลก่อนเข้า controller
│  ├─ .env.example                ตัวอย่างค่า environment
│  ├─ RELEASE_CHECKLIST.md        เช็กลิสต์ก่อนปล่อยระบบ
│  └─ package.json                คำสั่งและ dependencies ฝั่ง backend
├─ frontend/                      โค้ดฝั่งเว็บแอป
│  ├─ src/
│  │  ├─ components/              ส่วนประกอบ UI ที่นำกลับมาใช้ซ้ำ
│  │  ├─ pages/                   หน้าหลักของระบบ
│  │  ├─ locales/                 ไฟล์คำแปลภาษาไทย/อังกฤษ
│  │  ├─ services/                ตัวเรียก API
│  │  └─ utils/                   ฟังก์ชันช่วยเหลือและ unit tests
│  └─ package.json                คำสั่งและ dependencies ฝั่ง frontend
├─ docs/diagrams/                 ไฟล์แผนภาพ ER และ Flow (mmd/png/svg)
├─ TEST_E2E_API.ps1               สคริปต์ทดสอบ API แบบ end-to-end
├─ TEST_SUITE.bat                 สคริปต์ทดสอบแบบเร็วบน Windows
└─ TEST_SUITE.sh                  สคริปต์ทดสอบแบบเร็วบน Linux/macOS
```

### 3.1 ไฟล์สำคัญระดับลึก (แนะนำให้เริ่มอ่านจากจุดนี้)

#### Backend (`backend/src`)
- `index.js` จุดเริ่มรันเซิร์ฟเวอร์
- `app.js` รวม middleware และ routes หลัก
- `config/database.js` การเชื่อมต่อ MongoDB
- `middleware/auth.js` ตรวจ JWT และสิทธิ์ผู้ใช้
- `middleware/errorHandler.js` รูปแบบ error กลางของระบบ
- `middleware/validate.js` ตรวจข้อมูลด้วย validator ก่อนเข้า controller
- `middleware/requestContext.js` สร้าง `requestId` ต่อคำขอ
- `middleware/requestLogger.js` บันทึก log คำขอ
- `middleware/rateLimit.js` จำกัดจำนวน request
- `controllers/` ตรรกะธุรกรรมหลัก เช่น `saleController.js`, `purchaseController.js`, `transferController.js`, `adjustmentController.js`
- `models/` โครงสร้างข้อมูล เช่น `Product.js`, `Sale.js`, `Purchase.js`, `StockTransfer.js`, `AuditLog.js`
- `routes/` เส้นทาง API ตามโมดูล
- `utils/stock.js` และ `utils/transaction.js` สำหรับความถูกต้องของสต็อกแบบ atomic/transaction-safe
- `validators/transactionValidators.js` กฎ validation ของ flow ธุรกรรม
- `scripts/init-db.js` สร้างข้อมูลตัวอย่าง
- `scripts/release-check.js` ตรวจความพร้อมก่อนปล่อยระบบ
- `scripts/migrate-stock-reserved.js` migration ฟิลด์ `stock_reserved`
- `tests/` ชุดทดสอบ backend

#### Frontend (`frontend/src`)
- `App.jsx` จุดรวม route และโครงหน้า
- `pages/` หน้าหลัก เช่น `Sales.jsx`, `Inventory.jsx`, `Reports.jsx`, `Products.jsx`
- `components/` คอมโพเนนต์ใช้ซ้ำ เช่น `ReceiptPrinter.jsx`, `DiscountPanel.jsx`, `ReportsCharts.jsx`
- `services/api.js` รวมฟังก์ชันเรียก API
- `locales/en.json` และ `locales/th.json` ข้อความหลายภาษา
- `utils/` ฟังก์ชันช่วยเหลือและไฟล์ test เช่น `currency.js`, `reportsExport.js`, `errors.js`

#### เอกสารและเครื่องมือทดสอบ
- `TEST_E2E_API.ps1` ทดสอบ API แบบ end-to-end
- `TEST_SUITE.bat` และ `TEST_SUITE.sh` ชุดทดสอบแบบเร็ว
- `docs/diagrams/` แผนภาพ ER/Flow ทั้ง `.mmd`, `.png`, `.svg`
- `backend/RELEASE_CHECKLIST.md` รายการตรวจสอบก่อนปล่อยระบบ
- `backend/RELEASE_NOTES_2026-02-17.md` บันทึกการเปลี่ยนแปลงล่าสุด

## 4) การตั้งค่าและรันโปรแกรม

### 4.1 รัน Backend
```bash
cd backend
npm install
```

คัดลอกไฟล์ env
```bash
copy .env.example .env
```
(ถ้าใช้ macOS/Linux ใช้ `cp .env.example .env`)

จากนั้นแก้ค่าใน `.env` อย่างน้อย:
- `MONGODB_URI`
- `JWT_SECRET`
- `PORT` (ค่าเริ่มต้น 5000)

รันเซิร์ฟเวอร์
```bash
npm run dev
```

### 4.2 เตรียมข้อมูลตัวอย่าง (แนะนำครั้งแรก)
```bash
cd backend
node src/scripts/init-db.js
```
บัญชีตัวอย่าง:
- `admin` / `123456`
- `cashier` / `123456`

### 4.3 รัน Frontend
```bash
cd frontend
npm install
npm start
```

## 5) URL ที่ใช้
- หน้าเว็บ: `http://localhost:3000`
- API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`

## 6) วิธีใช้งานโปรแกรม (งานหลัก)

### 6.1 เข้าสู่ระบบ
1. เปิดเว็บหน้า Login
2. ใส่ Username/Password
3. กดเข้าสู่ระบบ

### 6.2 ขายสินค้า (Sales)
1. ไปหน้า Sales
2. ค้นหาหรือเลือกสินค้า
3. เพิ่มสินค้าเข้าตะกร้าและปรับจำนวน
4. เลือกวิธีชำระเงิน
5. กดยืนยันการขาย
6. ตรวจใบเสร็จ/ส่งออก PDF ได้จากหน้าที่เกี่ยวข้อง

### 6.3 รับสินค้าเข้า (Stock In / Purchases)
1. ไปหน้ารับสินค้า
2. เลือก Supplier
3. เพิ่มรายการสินค้าและจำนวน
4. บันทึกรายการรับเข้า

### 6.4 ปรับสต็อก (Adjustments)
1. ไปหน้า Inventory Adjustments
2. เลือกสินค้าและประเภทการปรับ (เพิ่ม/ลด)
3. ใส่จำนวนและเหตุผล
4. บันทึก

### 6.5 โอนสต็อก (Transfers)
1. ไปหน้า Inventory Transfers
2. เลือกสินค้า, ต้นทาง, ปลายทาง, จำนวน
3. สร้างรายการโอน
4. เปลี่ยนสถานะเป็น in-transit/completed/cancelled ตามงานจริง

### 6.6 รายงาน (Reports)
1. ไปหน้า Reports
2. เลือกเดือน/ปีหรือช่วงข้อมูลที่ต้องการ
3. ดูกราฟและสรุปยอด
4. ส่งออก PDF/CSV ได้จากปุ่มในหน้า

## 7) คำสั่งทดสอบระบบ

### Backend
```bash
cd backend
npm test
npm run release:check
npm run migrate:stock-reserved
```

### Frontend
```bash
cd frontend
npm test -- --watchAll=false
npm run build
```

### End-to-End API (PowerShell)
```powershell
powershell -ExecutionPolicy Bypass -File .\TEST_E2E_API.ps1
```

## 8) การปล่อยระบบ (Release)
- ตรวจ `backend/RELEASE_CHECKLIST.md`
- ตรวจ `backend/RELEASE_NOTES_2026-02-17.md`
- ทำ smoke test หลัง deploy ทุกครั้ง

## 9) เอกสารที่เกี่ยวข้อง
- `QUICK_START.md` คู่มือเริ่มเร็ว
- `SETUP.md` คู่มือติดตั้ง
- `API_REFERENCE.md` เอกสาร API
- `DOCUMENTATION_INDEX.md` ดัชนีเอกสาร
