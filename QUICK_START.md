# คู่มือเริ่มต้นใช้งานเร็ว (Quick Start)

## รันแบบเร็วภายในไม่กี่นาที

### 1) เปิด MongoDB ให้พร้อมใช้งาน
ตรวจให้แน่ใจว่า MongoDB ทำงานแล้ว

### 2) รัน Backend
```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

### 3) ใส่ข้อมูลตัวอย่าง (ครั้งแรก)
```bash
cd backend
node src/scripts/init-db.js
```

### 4) รัน Frontend
```bash
cd frontend
npm install
npm start
```

### 5) เข้าใช้งาน
- Web: `http://localhost:3000`
- Login ตัวอย่าง:
  - `admin / 123456`
  - `cashier / 123456`

## วิธีใช้งานหลักอย่างย่อ
- ขายสินค้า: หน้า Sales -> เพิ่มสินค้า -> เลือกชำระเงิน -> ยืนยัน
- รับสินค้าเข้า: หน้า Stock In/Purchases -> เลือก supplier -> บันทึก
- ปรับสต็อก: หน้า Inventory -> Adjustments
- โอนสต็อก: หน้า Inventory -> Transfers
- รายงาน: หน้า Reports -> เลือกช่วงข้อมูล -> ส่งออก PDF/CSV

## ตรวจสอบระบบแบบเร็ว
```bash
cd backend
npm test
npm run release:check
```

```bash
cd frontend
npm test -- --watchAll=false
npm run build
```
