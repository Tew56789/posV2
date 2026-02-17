# รายการตรวจสอบก่อนปล่อย Backend

## 1) Environment
- คัดลอก `backend/.env.example` เป็น `backend/.env`
- ตั้งค่า `NODE_ENV=production`
- ตั้งค่า `MONGODB_URI` และ `JWT_SECRET` ให้ปลอดภัย

## 2) ตรวจสอบก่อนปล่อย
- รัน `npm test`
- รัน `npm run release:check`
- ตรวจว่าระบบส่ง `requestId` และ error code ได้ถูกต้อง

## 3) Migration
- รัน `npm run migrate:stock-reserved`
- ตรวจว่าไม่มีข้อมูลที่ขาดฟิลด์ `stock_reserved`

## 4) หลังปล่อย
- ทดสอบ flow ขาย/รับเข้า/ปรับสต็อก/โอนสต็อก
- ตรวจบันทึก `AuditLog`
- ตรวจรายงานและการส่งออกไฟล์
