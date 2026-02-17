# บันทึกการเปลี่ยนแปลงระบบ (Release Notes)

**วันที่อ้างอิง:** 17 กุมภาพันธ์ 2026  
**ขอบเขต:** Backend, Frontend, เอกสาร, และความพร้อมก่อนปล่อยระบบ

## ภาพรวมการเปลี่ยนแปลง
อัปเดตรอบนี้เน้นการยกระดับเสถียรภาพและความพร้อมใช้งานจริงของระบบ POS ทั้งฝั่งธุรกรรมสต็อก, มาตรฐาน API, ความปลอดภัย, ความสามารถในการตรวจสอบย้อนหลัง (audit/traceability), และการใช้งานหน้าเว็บ

## Backend
### 1) API Contract และ Validation
- เพิ่มมาตรฐาน error response กลาง (`success`, `code`, `message`, `requestId`)
- เพิ่มชั้น validation สำหรับ endpoint ธุรกรรมหลัก
- ปรับ error handler ให้รายงานผลสอดคล้องกันทั้งระบบ

### 2) Data Integrity สำหรับสต็อก
- เพิ่ม utility สำหรับ stock delta แบบ atomic
- ปรับ flow การขาย/รับเข้า/ปรับสต็อก/โอนสต็อก ให้ใช้ transaction-safe pattern
- ป้องกันสต็อกติดลบจากการแข่งขันคำสั่ง (race condition)

### 3) Observability และ Audit
- เพิ่ม `requestId` ทุก request/response
- เพิ่ม structured request logging และ error logging
- เพิ่ม `AuditLog` model สำหรับบันทึกการเปลี่ยนแปลงสำคัญ

### 4) Security และ Hardening
- เพิ่ม security headers
- เพิ่ม rate limiting (รวมถึง auth route)
- จำกัดขนาด payload request

### 5) Performance
- ปรับ report query ให้ลดปัญหา N+1
- เพิ่ม index ใน model ที่ใช้ query บ่อย

## Frontend
- ปรับ UX/UI ในหน้าหลักหลายจุดให้ใช้งานง่ายขึ้น
- ปรับการแสดงผลรายงานและกราฟให้อ่านง่าย
- แก้การส่งออกข้อมูลรายงาน (PDF/CSV) ให้เสถียรขึ้น
- เพิ่มความสอดคล้องภาษาไทย/อังกฤษทั้งระบบ

## Testing และ Release Readiness
- เพิ่ม backend test suites สำหรับ health/error/security
- frontend tests ผ่าน
- frontend production build ผ่าน
- release check script ผ่าน
- migration `stock_reserved` ผ่าน

## เอกสารและสคริปต์ที่เพิ่ม/ปรับ
- `backend/RELEASE_CHECKLIST.md`
- `backend/.env.example`
- `backend/src/scripts/release-check.js`
- `backend/src/scripts/migrate-stock-reserved.js`

## หมายเหตุสำหรับการปล่อยระบบจริง
- ตรวจค่า environment production ให้ครบ
- รัน migration ทุก environment ที่เกี่ยวข้อง
- ทำ smoke test หลัง deploy รอบสุดท้าย
